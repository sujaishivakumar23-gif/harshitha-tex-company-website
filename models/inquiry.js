const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema({

    name:{
        type:String,
        required:true
    },

    company:{
        type:String
    },

    email:{
        type:String,
        required:true
    },

    phone:{
        type:String
    },

    message:{
        type:String,
        required:true
    }

},{
    timestamps:true
});

module.exports = mongoose.model("Inquiry", inquirySchema);