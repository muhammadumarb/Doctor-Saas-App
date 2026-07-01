const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const Userschema = new mongoose.Schema({
    name: {
        type: String,
        require: true,
        minlength: 3,
    },
    email: {
        type: String,
        unique: true,
        require: [true, 'Please enter a valid email'],
    },
    password: {
        type: String,
        require: [true, 'Please enter a password'],
    },
    verified: {
        type: Boolean,
        default: false,
    },
},{timestamps:true})

Userschema.pre('save', async function (next) {
    if(!this.isModified('password')) return 
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    
})

Userschema.methods.AccessToken = function () {
    const token = jwt.sign({ userId: this._id }, process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' },
    )
    return token
}
Userschema.methods.RefreshToken = function () {
    const token = jwt.sign({ userId: this._id }, process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' },
    )
    return token
}
Userschema.methods.passwordMatch = async function (password) {
    const isMatch = await bcrypt.compare(password, this.password)
    return isMatch
}

module.exports = mongoose.model('User', Userschema);