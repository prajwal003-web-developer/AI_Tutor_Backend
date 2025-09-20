const mongoose = require("mongoose")

const messageSchema = new mongoose.Schema({
    ProjectId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Project"
    },
    User: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
   MessageBy:{
        type:String,
        required:true
    },
    Message:{
        type:String,
        required:true
    }
}, { timestamps: true })


module.exports = mongoose.model("Message", messageSchema);