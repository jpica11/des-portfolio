import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// In Docker, dist is copied to the same directory as server.js
// Locally, this would be ../dist/public relative to client/
const distPath = process.env.NODE_ENV === "production"
  ? path.resolve(__dirname, "dist")
  : path.resolve(__dirname, "..", "dist", "public");

app.use(express.static(distPath, { maxAge: "1d" }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "healthy", service: "frontend" });
});

app.use("*", (_req, res) => {
  res.sendFile(path.resolve(distPath, "index.html"));
});

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
app.listen(port, () => {
  console.log(`Frontend server listening on port ${port}`);
});
