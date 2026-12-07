const express = require("express");
const fs = require("fs");
const path = require("path"); // Import path module
const csv = require("csv-parser");

const router = express.Router(); // Cleaned up (no need to require express again)

// 1. SECURITY: Whitelist allowed timeframes to prevent Path Traversal attacks
const ALLOWED_TIMEFRAMES = ["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w", "1M"];

router.get("/:symbol/:timeframe", (req, res) => {
    const {symbol, timeframe} = req.params;

    // Validate timeframe
    if (!ALLOWED_TIMEFRAMES.includes(timeframe)) {
        return res.status(400).json({ error: "Invalid timeframe. Allowed: " + ALLOWED_TIMEFRAMES.join(", ") });
    }

    const results = [];
    
    // 2. RELIABILITY: Use __dirname so it finds the file regardless of where you start the server
    const filePath = path.join(__dirname, `../${symbol}_DATAS/${symbol}_${timeframe}.csv`);

    fs.createReadStream(filePath)
        .pipe(csv({ separator: "\t" }))
                .on("data", (row) => {
            const data = {};
            Object.keys(row).forEach((key) => {
                data[key.trim()] = row[key];
            });

            // 1. Clean the Date format (Change "2026.01.02" to "2026-01-02")
            const rawDate = data["<DATE>"] || "";
            const formattedDate = rawDate.replace(/\./g, '-');

            // 2. Safely handle missing Time
            const rawTime = data["<TIME>"];
            let datetimeStr = formattedDate;
            
            // Only add time if it exists and isn't literally the word "undefined"
            if (rawTime && rawTime !== "undefined" && rawTime.trim() !== "") {
                datetimeStr = `${formattedDate} ${rawTime}`;
            }

            results.push({
                symbol: "EURUSD",
                datetime: datetimeStr, // Now it will be "2026-01-02" or "2026-01-02 14:30"
                open: parseFloat(data["<OPEN>"]),
                high: parseFloat(data["<HIGH>"]),
                low: parseFloat(data["<LOW>"]),
                close: parseFloat(data["<CLOSE>"]),
                tickvol: Number(data["<TICKVOL>"]),
                spread: Number(data["<SPREAD>"]),
            });
        })
        .on("end", () => {
            res.json({
                data: results
            });
        })
        .on("error", (err) => {
            // This will catch "File Not Found" errors if the CSV doesn't exist
            res.status(500).json({
                error: err.message
            });
        });
});

module.exports = router;