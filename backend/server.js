require("dotenv").config();
const express = require("express");
const http = require("http");
const path = require("path");
const jwt = require("jsonwebtoken");
const { isObjectIdOrHexString } = require("mongoose");
const User = require("./models/User");
const Ticket = require("./models/Ticket");
const { canView } = require("./controllers/ticketController");
const cors = require("cors");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const { notFound, errorHandler } = require("./middleware/errors");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" } });
app.set("io", io);
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

if (process.env.NODE_ENV !== "production") {
  app.get("/", (req, res) => res.send("HelpDesk API is running"));
}
app.get("/api/health", (req, res) => res.json({ success: true, message: "HelpDesk server is healthy" }));
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/dashboard", dashboardRoutes);

io.use(async (socket, next) => {
  try {
    const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    socket.data.user = await User.findById(id).select("role");
    if (socket.data.user) return next();
  } catch {
    // Missing and invalid credentials both require authentication.
  }
  next(new Error("Authentication required"));
});

io.on("connection", socket => {
  socket.on("join-ticket", async ticketId => {
    if (typeof ticketId !== "string" || !isObjectIdOrHexString(ticketId)) return;
    try {
      const ticket = await Ticket.findById(ticketId);
      if (ticket && canView(ticket, socket.data.user)) socket.join(`ticket:${ticket._id}`);
    } catch (error) {
      console.error("Ticket room lookup failed:", error.message);
    }
  });
});

if (process.env.NODE_ENV === "production") {
  const frontend = path.join(__dirname, "../frontend/dist");
  app.use("/api", notFound);
  app.use(express.static(frontend));
  app.get("*", (req, res) => res.sendFile(path.join(frontend, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => server.listen(PORT, () => console.log(`HelpDesk API listening on port ${PORT}`)))
  .catch(err => { console.error("Database connection failed:", err.message); process.exit(1); });
