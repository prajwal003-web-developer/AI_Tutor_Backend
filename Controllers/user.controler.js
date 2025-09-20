const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const ThrowError = require("../utils/Error"); // your error handler
const User = require("../Models/user"); // Mongoose User model
const projects = require("../Models/projects");

const register = async (req, res) => {
    try {
        const { Email, Password, Name } = req.body;

        // Basic validations
        if (!Email || !Password || !Name) {
            throw new Error("All fields are required");
        }

        if (Password.length < 8) {
            throw new Error("Password should be at least 8 characters long");
        }

        if (!Email.includes("@") || !Email.includes(".")) {
            throw new Error("Invalid email address");
        }

        // Check if user already exists
        const existingUser = await User.findOne({ Email: Email });
        if (existingUser) {
            throw new Error("User with this email already exists");
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(Password, salt);

        // Create user
        const user = await User.create({
            Name: Name,
            Email: Email,
            Password: hashedPassword,
        });

        // Create JWT token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
        });
    } catch (error) {
        return ThrowError(res, error);
    }
};


const Login = async (req, res) => {
    try {
        const { Email, Password } = req.body;
        if (!Email || !Password) throw new Error("Email and password are required");

        const user = await User.findOne({ Email: Email });
        if (!user) throw new Error("Invalid email or password");

        const isMatch = await bcrypt.compare(Password, user.Password);
        if (!isMatch) throw new Error("Invalid email or password");

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
        });
    } catch (error) {
        return ThrowError(res, error);
    }
};

const Me = async (req, res) => {
    try {
        const user = req.user

        if (!user) throw new Error("Id Not Available")

        const Projects = await projects.find({ User: user.id }).sort({ IsPinned: -1, createdAt: -1 }); 
        const ME = await User.findById(user.id).select('-Password')

        if(!ME) throw new Error("Sorry No User Found")

        res.status(200).json({
            success: true,
            Projects,
            user:ME
        });


    } catch (error) {
        return ThrowError(res, error);
    }
}


module.exports = { register, Login,Me };
