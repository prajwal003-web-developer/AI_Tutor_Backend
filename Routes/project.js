const express = require("express");
const router = express.Router();
const {
  addProject,
  updateProject,
  deleteProject,
  togglePinProject
} = require("../Controllers/project.controller");
const Authorize = require("../Middleware/middleware");
const { upload } = require("../utils/Multer");


router.post("/project", Authorize,upload.single('file'), addProject);


router.put("/project/:id", Authorize, updateProject);


router.delete("/project/:id", Authorize, deleteProject);


// PUT /projects/:id/pin?pin=true or pin=false
router.put("/project/:id/pin", Authorize, togglePinProject);

module.exports = router;
