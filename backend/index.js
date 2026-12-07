const express = require("express");
const fs = require("fs");
const csv = require("csv-parser");
const cors = require("cors");
const EURUSDRoute = require("./Routes/trading-routes/EURUSDRoute");
const userRoute = require("./Routes/userRoute");
const timeTrackingRoute = require("./Routes/productivity-routes/timeTrackingRoute");
const todoRoute = require("./Routes/productivity-routes/todoRoutes");
const notificationRoutes = require("./Routes/notificationsRoutes");
const strategyRoute = require("./Routes//trading-routes/strategyRoute")
const tradingRoute = require("./Routes/trading-routes/tradeRoutes")

//DB Connection file
const DBConnection = require("./DBConnection/DBConnection");

const app = express();

app.use(express.json());

app.use(cors());

const PORT = 5000;

DBConnection();

//Routes for user
app.use("/api/users", userRoute);

//Routes for Strategy
app.use("/api/strategies", strategyRoute);
app.use("/api/trades", tradingRoute)

//Routes for notification
app.use("/api/notifications", notificationRoutes);

//Productivity api routes
app.use("/api/workinghours", timeTrackingRoute);
app.use("/api/todos", todoRoute);

//Routes for chart datas
app.use("/api", EURUSDRoute);

app.get("/", (req, res) => {
  return res
    .status(200)
    .send({ message: "This is the base URL for trading super platform app." });
});

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
