const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
});

// ✅ Gemini Setup
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ Missing GEMINI_API_KEY in .env");
  process.exit(1);
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });


io.on("connection", (socket) => {
  console.log("⚡ User connected:", socket.id);

  socket.on("sendMessage", async (msg) => {
    console.log("👤 User:", msg);

    try {
      const result = await model.generateContent(msg);
      const reply = await result.response.text();
      console.log("🤖 Bot:", reply);

      socket.emit("receiveMessage", reply);
    } catch (err) {
      console.error("❌ Gemini API Error:", err.message || err);
      socket.emit("receiveMessage", "⚠️ Gemini API error: " + (err.message || err));
    }
  });

  socket.on("disconnect", () => {
    console.log("🔌 User disconnected:", socket.id);
  });
});

const PORT = 5000;
server.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
