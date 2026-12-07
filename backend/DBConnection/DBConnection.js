const mongoose = require('mongoose');
require('dotenv').config();

const DBConnection = async() => {
    try {
        await mongoose.connect(process.env.MONGO_DB_URI);
        console.log("Database connected.");
    } catch (error) {
        console.log(error);
    }
}

module.exports = DBConnection;