import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./db.js";
import userRoutes from "./userRoutes.js";
import sessionRoutes from "./sessionRoutes.js";

dotenv.config();

connectDB();

const app = express();
const port = process.env.PORT || 5000;

// Resolve __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    // In production, we need to allow the Vercel domain specifically
    // For now, you can add your localhost and a placeholder,
    // or come back and update this AFTER you deploy the frontend.
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      // You will paste your Vercel URL here later: e.g., "https://co2-training.vercel.app"
    ],
    credentials: true, // Essential for cookies
  })
);

// Routes
app.use("/api/users", userRoutes);
app.use("/api/sessions", sessionRoutes);

if (process.env.NODE_ENV === "production") {
  const __dirname = path.resolve();
  app.use(express.static(path.join(__dirname, "dist")));

  app.get("*", (req, res) =>
    res.sendFile(path.resolve(__dirname, "dist", "index.html"))
  );
} else {
  app.get("/", (req, res) => res.send("Server is ready"));
}

app.listen(port, () => console.log(`Server started on port ${port}`));
