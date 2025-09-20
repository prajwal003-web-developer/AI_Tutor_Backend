const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { connectDB } = require("./utils/DB");

const userRouter = require("./Routes/user");
const MessageRouter = require("./Routes/message")
const ProjectRouter = require("./Routes/project")

dotenv.config();

const app = express();

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allowed origins
const origins = [
  "http://localhost:5173",
   "http://localhost:3000",
   'https://ask-tutor.vercel.app'
];

// Dynamic CORS handler (allows regex + list)
app.use(
  cors({
    credentials: true,
    origin: origins
  })
);

// Routes
app.use("/api/auth", userRouter);
app.use("/api", MessageRouter);
app.use("/api", ProjectRouter);

// Start server after DB connects
const PORT = process.env.PORT || 5000;

app.get('/awake',(req,res)=>{
  res.send("Hello World")
})

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ DB connection failed:", err);
    process.exit(1);
  });
