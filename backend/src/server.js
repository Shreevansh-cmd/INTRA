require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");

const marketRoutes = require("./routes/marketRoutes");
const { initMarketGateway } = require("./gateways/marketGateway");

// ─── Express App ──────────────────────────────────────────────────────────────

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/market", marketRoutes);

app.get("/", (req, res) => {
    res.send("INTRA Backend Running");
});

// ─── HTTP + Socket.IO Server ──────────────────────────────────────────────────

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
    // Increase ping timeout for resilient connections
    pingTimeout: 20000,
    pingInterval: 25000,
});

// ─── Initialize WebSocket Gateway ────────────────────────────────────────────

initMarketGateway(io);

// ─── Start Server ─────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`[INTRA] Server running on port ${PORT}`);
    console.log(`[INTRA] REST API   → http://localhost:${PORT}/api/market`);
    console.log(`[INTRA] WebSocket  → ws://localhost:${PORT}`);
});