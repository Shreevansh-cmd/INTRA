require("dotenv").config();

const express = require("express");
const cors = require("cors");

const marketRoutes = require("./routes/marketRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/market", marketRoutes);

app.get("/", (req, res) => {
    res.send("INTRA Backend Running");
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});