from fastapi.middleware.cors import CORSMiddleware


import os
import asyncio
import json
from typing import Any, Dict
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import asyncpg
import sqlparse
from sqlparse.tokens import DML
from dotenv import load_dotenv
from groq import Groq

# --- Load env vars ---
load_dotenv("../.env")
load_dotenv(".env")

dsn = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_DSN")
if dsn and dsn.startswith("prisma+postgres://"):
    dsn = dsn.replace("prisma+postgres://", "postgresql://", 1)

POSTGRES_DSN = dsn
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MAX_ROWS = int(os.getenv("MAX_ROWS", "200"))
QUERY_TIMEOUT = float(os.getenv("QUERY_TIMEOUT", "5.0"))

if not (GROQ_API_KEY and POSTGRES_DSN):
    raise RuntimeError("Missing GROQ_API_KEY or POSTGRES_DSN")

client = Groq(api_key=GROQ_API_KEY)
app = FastAPI(title="AI SQL Layer for Prisma Schema")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",   # your Next.js dev server
        "http://127.0.0.1:3000",   
        
    ],
    allow_credentials=True,
    allow_methods=["*"],  # GET, POST, OPTIONS, etc.
    allow_headers=["*"],  # Authorization, Content-Type, etc.
)

# --------------------------------------------------------
# Pydantic model
# --------------------------------------------------------
class QueryRequest(BaseModel):
    user_id: str | None = None
    nl_query: str

# --------------------------------------------------------
# SQL safety check
# --------------------------------------------------------
def is_select_only(sql: str) -> bool:
    parsed = sqlparse.parse(sql)
    if not parsed:
        return False
    for statement in parsed:
        for token in statement.tokens:
            if token.ttype is DML and token.value.upper() != "SELECT":
                return False
    up = sql.upper()
    if any(k in up for k in ["INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "TRUNCATE", "CREATE", "EXEC", "CALL"]):
        return False
    return True

# --------------------------------------------------------
# Groq chat (runs in background thread)
# --------------------------------------------------------
async def call_groq_chat(system: str, user_prompt: str):
    loop = asyncio.get_running_loop()
    def _sync_call():
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_prompt}
            ],
            max_tokens=1500,
            temperature=0.0,
        )
        return completion
    try:
        completion = await loop.run_in_executor(None, _sync_call)
        return completion.choices[0].message.content
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM error: {e}")

# --------------------------------------------------------
# Introspect PostgreSQL schema
# --------------------------------------------------------
async def introspect_schema(pool: asyncpg.pool.Pool) -> Dict[str, Any]:
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT table_schema, table_name, column_name, data_type
            FROM information_schema.columns
            WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
            ORDER BY table_schema, table_name, ordinal_position;
        """)
    schema = {}
    for r in rows:
        key = f"{r['table_schema']}.{r['table_name']}"
        schema.setdefault(key, []).append({"column": r["column_name"], "type": r["data_type"]})
    schema["__table_names__"] = [r["table_name"] for r in rows]
    return schema

# --------------------------------------------------------
# Business context for Groq (maps your Prisma schema)
# --------------------------------------------------------
DOMAIN_CONTEXT = """
Business context:
- "Invoice" contains the invoices, total amounts, and status.
- "Payment" contains dueDate and payment terms; each Payment references an Invoice by invoiceUuid.
- "Vendor" and "Customer" link to invoices.
- An "overdue invoice" means a record in "Invoice" where related "Payment"."dueDate" < CURRENT_DATE
  AND "Invoice"."status" != 'Paid'.
- Always join Invoice and Payment on "Invoice"."invoiceUuid" = "Payment"."invoiceUuid".
- Always use fully qualified table names like public."Invoice" and public."Payment".
- "Spend" means SUM("Invoice"."invoiceTotal").
"""


# --------------------------------------------------------
# System prompt builder
# --------------------------------------------------------
def build_system_prompt(schema_text: str) -> str:
    return f"""
You are a SQL assistant for a financial PostgreSQL database.
Given a natural-language question, the schema, and the business context,
return one valid JSON object with a single SQL query.

Output JSON format:
{{ "sql": "<SQL_QUERY_HERE>" }}

Rules:
- Use ONLY the tables and columns listed in the schema below.
- Use fully qualified names like public."Invoice" and quote identifiers
  exactly as shown in the schema (PostgreSQL is case-sensitive).
- Always wrap table and column names that have uppercase letters in double quotes.
  Example: SELECT "invoiceTotal" FROM public."Invoice";
- Never convert field names to lowercase.
- Never invent tables or columns.
- If a table or column is missing, return:
  {{ "sql": "SELECT /* cannot answer: missing table */ 1 WHERE false" }}
- Never end statements with semicolons.
- Only SELECT queries are allowed.

Business Context:
{DOMAIN_CONTEXT}

Schema:
{schema_text}
"""


# --------------------------------------------------------
# Startup & Shutdown
# --------------------------------------------------------
@app.on_event("startup")
async def startup():
    app.state.db_pool = await asyncpg.create_pool(dsn=POSTGRES_DSN, min_size=1, max_size=5)

@app.on_event("shutdown")
async def shutdown():
    await app.state.db_pool.close()

# --------------------------------------------------------
# /query endpoint
# --------------------------------------------------------
@app.post("/query")
async def query_endpoint(req: QueryRequest):
    pool: asyncpg.pool.Pool = app.state.db_pool
    schema = await introspect_schema(pool)
    schema_text = json.dumps(schema, indent=2)
    system_prompt = build_system_prompt(schema_text)

    # Ask LLM
    text = await call_groq_chat(system_prompt, req.nl_query)

    # Extract JSON
    def extract_json(s: str):
        s = s.strip().strip("`")
        start, end = s.find("{"), s.rfind("}")
        return s[start:end+1] if start != -1 and end != -1 else s
    try:
        payload = json.loads(extract_json(text))
        generated_sql = payload.get("sql", "").rstrip(";").strip()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse LLM JSON: {e}")

    # Fix plural/singular naming
    all_tables = schema["__table_names__"]
    for wrong in ("invoice", "invoices", "vendor", "vendors", "payment", "payments"):
        singular = wrong.rstrip("s")
        plural = singular + "s"
        if singular in generated_sql and plural in all_tables:
            generated_sql = generated_sql.replace(singular, plural)
        elif plural in generated_sql and singular in all_tables:
            generated_sql = generated_sql.replace(plural, singular)

    if not is_select_only(generated_sql):
        raise HTTPException(status_code=400, detail="Only SELECT queries allowed")

    sql_to_run = generated_sql
    if "LIMIT" not in sql_to_run.upper():
        sql_to_run = f"SELECT * FROM ({sql_to_run}) AS subq LIMIT {MAX_ROWS}"

    try:
        async with pool.acquire() as conn:
            await conn.execute(f"SET LOCAL statement_timeout = {int(QUERY_TIMEOUT*1000)};")
            rows = await conn.fetch(sql_to_run)
            results = [dict(r) for r in rows]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query execution error: {e}")

    return {"sql": generated_sql, "results": results, "meta": {"rows_returned": len(results)}}
