const mongoose = require('mongoose')

const otpSchema = new mongoose.Schema({
    
    email: {
        type: String,
        require: [true, 'Please enter a valid email'],
    },
    otphash: {
        type: String,
        require: [true, 'Please enter a valid otp'],
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        require: [true, 'Please enter a valid user'],
    },
    verified: {
        type: Boolean,
        default: false,
    },
},{timestamps:true})    

module.exports = mongoose.model('otpModel', otpSchema);