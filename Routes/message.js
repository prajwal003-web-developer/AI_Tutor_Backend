const express = require("express");
const router = express.Router();
const { GetMessage, GetAllMessages } = require("../Controllers/message.controller");
const Authorize = require("../Middleware/middleware");



router.post("/message/:ProjectId", Authorize, GetMessage);


router.get("/messages/:ProjectId", Authorize, GetAllMessages);

module.exports = router;
