const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/quote/:symbol", async (req, res) => {
    try {
        const symbol = req.params.symbol;

        const response = await axios.get(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.FINNHUB_API_KEY}`
        );

        res.json(response.data);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch stock data",
        });
    }
});

module.exports = router;