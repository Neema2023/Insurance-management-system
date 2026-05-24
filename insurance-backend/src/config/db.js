const mongoose = require("mongoose");

const connectDB = async() => {
    try {
        const uri = process.env.MONGO_URI;

        if (!uri) {
            console.error("❌ MONGO_URI missing in .env file");
            process.exit(1);
        }

        await mongoose.connect(uri); // No extra options needed in Mongoose v7+

        console.log("✅ MongoDB Connected Successfully");
    } catch (err) {
        console.error("❌ MongoDB Connection Error:", err.message);
        process.exit(1);
    }
};

module.exports = connectDB;