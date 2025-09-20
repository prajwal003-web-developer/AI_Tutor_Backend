const mongoose =  require("mongoose")

const projectSchema = new mongoose.Schema({
    Name:{
        type:String,
        required:true
    },
    Description:{
        type:String,
        required:true
    },
    User:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'User'
    },
    IsPinned:{
        type:Boolean,
        default:false
    }
},{timestamps:true})


module.exports = mongoose.model("Project", projectSchema);