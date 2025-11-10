import { Request, Response, Router } from "express";

const router = Router();

/* =======================================================
   Endpoint: /chat-with-data
   Method:   POST
   Description: Forwards NL queries to Vanna AI and returns SQL + data
======================================================= */
router.post("/chat-with-data", async (req: Request, res: Response) => {
  const { query } = req.body;
  const vannaUrl = process.env.VANNA_API_BASE_URL;

  if (!vannaUrl)
    return res.status(500).json({ error: "VANNA_API_BASE_URL not set" });

  try {
    const resp = await fetch(`${vannaUrl}/generate-sql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: process.env.VANNA_API_KEY
          ? `Bearer ${process.env.VANNA_API_KEY}`
          : "",
      },
      body: JSON.stringify({ query }),
    });

    const data = await resp.json();
    res.json(data);
  } catch (error) {
    console.error("❌ /chat-with-data:", error);
    res.status(500).json({ error: "Failed to communicate with Vanna AI" });
  }
});

export default router;
