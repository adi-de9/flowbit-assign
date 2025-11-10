import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";

import analyticsRoutes from "./routes/analytics";
import invoicesRoutes from "./routes/invoices";
import chatRoutes from "./routes/chat";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" }));
app.use(bodyParser.json());
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

app.use("/api", analyticsRoutes);
app.use("/api", invoicesRoutes);
app.use("/api", chatRoutes);

app.get("/", (req, res) => res.send("✅ Backend running"));

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
