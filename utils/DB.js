const mongoose = require("mongoose")

const dotenv = require('dotenv')

dotenv.config()

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI
        await mongoose.connect(uri);

        console.log("MongoDB connected successfully!");
    } catch (error) {
        console.log(error.message)
    }
}

module.exports = {
    connectDB
}