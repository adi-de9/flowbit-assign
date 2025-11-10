"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { BrushCleaning, Loader2, Send, Sparkles } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

interface Message {
  sender: "user" | "ai";
  text: string;
  sql?: string;
  results?: any[];
}

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("ai_chat_msg");
    if (stored) {
      try {
        setMessages(JSON.parse(stored));
      } catch (error) {
        console.log("Failed to parse stored msg.");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("ai_chat_msg", JSON.stringify(messages));
  }, [messages]);

  const sendQuery = async () => {
    if (!input.trim()) return;

    const newUserMsg = { sender: "user" as const, text: input };
    setMessages((m) => [...m, newUserMsg]);
    setInput("");
    setLoading(true);
    console.log(input);

    try {
      const res = await axios.post("http://127.0.0.1:8000/query", {
        nl_query: input,
      });

      const aiMsg = {
        sender: "ai" as const,
        text: "Here’s your query result:",
        sql: res.data.sql,
        results: res.data.results,
      };
      setMessages((m) => [...m, aiMsg]);
    } catch (err: any) {
      const aiMsg = {
        sender: "ai" as const,
        text: err.response?.data?.detail || err.message || "Unknown error",
      };
      setMessages((m) => [...m, aiMsg]);
      console.log("error", err);
    } finally {
      setLoading(false);
    }
  };

  //Clear chat history manually (for a button)
  const clearChat = () => {
    localStorage.removeItem("ai_chat_history");
    setMessages([]);
  };

  return (
    <div className="flex flex-col items-center relative h-full w-full bg-gray-50">
      {/* Chat Area When No message*/}
      <div className="flex-1 h-full w-full max-w-7xl mx-auto overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-linear-to-br from-blue-100 to-purple-100 rounded-2xl mb-6 shadow-sm">
              <Sparkles className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome to Your Database Assistant
            </h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Ask questions in plain English and get instant SQL queries and
              results from your database.
            </p>

            {/*quick suggestions */}
            <div className="mt-8 flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
              {[
                "💡 Show overdue invoices as of today.",
                "📊 What’s the total spend in the last 90 days?",
                "🔍 List top 5 vendors by spend",
              ].map((text, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(text);
                    sendQuery();
                  }}
                  className="group flex items-center gap-2 px-4 py-2 rounded-full 
                 border border-gray-300 bg-white/90 hover:bg-blue-50 
                 text-gray-700 text-sm shadow-sm transition-all duration-200
                 hover:shadow-md active:scale-95"
                >
                  <span className="group-hover:text-blue-600">{text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl min-w-xs max-w-2xl ${
              msg.sender === "user"
                ? "bg-blue-500 text-white ml-auto"
                : "bg-white shadow text-gray-800"
            }`}
          >
            <div className="text-sm whitespace-pre-wrap">
              <ReactMarkdown>{msg.text}</ReactMarkdown>
            </div>

            {msg.results && msg.results.length > 0 && (
              <div className="overflow-x-auto mt-3 border rounded-lg">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-gray-100">
                    <tr>
                      {Object.keys(msg.results[0]).map((col) => (
                        <th key={col} className="p-2 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {msg.results.map((row, i) => (
                      <tr key={i} className="border-t">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="p-2">
                            {String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="italic text-gray-400 text-sm">Thinking...</div>
        )}
      </div>

      {/* Input Box */}
      <div className="border-t bg-gray-200 px-4 py-5 shadow-md sticky bottom-0 w-full">
        <div className="max-w-4xl mx-auto flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && sendQuery()}
            placeholder="Ask your database anything..."
            className="h-14 text-base rounded-xl border-2 border-gray-400 focus:border-blue-500 shadow-sm flex-1"
            disabled={loading}
          />
          <Button
            onClick={sendQuery}
            disabled={loading || !input.trim()}
            size="lg"
            className="h-14 px-8 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-md transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                <span className="font-medium">Send</span>
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-gray-500 mt-3 text-center">
          Powered by AI • Your queries are processed securely
        </p>
      </div>
      <button
        onClick={clearChat}
        className="absolute bottom-[20%] right-[10%] text-sm bg-blue-500  hover:bg-blue-600 cursor-pointer rounded-full p-4 transition"
      >
        <BrushCleaning color="white" />
      </button>
    </div>
  );
}
