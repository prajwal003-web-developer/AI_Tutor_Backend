const express = require("express");
const router = express.Router();
const { register, Login, Me } = require("../Controllers/user.controler");
const Authorize = require("../Middleware/middleware");



router.post("/register", register);


router.post("/login", Login);


router.get("/me", Authorize, Me);

module.exports = router;
