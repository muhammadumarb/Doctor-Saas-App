const User = require('../models/auth.model')
const sendEmail = require('../service/email.service')
const {generateOtp,getOtpHtml} = require('../utils/utils')
const bcrypt = require('bcrypt')
const otpModel = require('../models/otp.model')
const jwt = require('jsonwebtoken')


exports.register = async(req,res)=>{
    try{
        const {name,email,password}=req.body;
        if(!name||!email||!password){
            return res.status(400).json({message:'Please enter name,email and password'})
        }
        const user = await User.create({name,email,password})
      
     await otpModel.deleteMany({ user: user._id })


      const otp = generateOtp()
      const html = getOtpHtml(otp)
      const otphash =await bcrypt.hash(otp,10)
      await otpModel.create({
       email:user.email,
       otphash,
       user:user._id,
      })

      await sendEmail(email,'otp verification',`Your OTP is ${otp}`)

     
       res.status(201).json({user:{
        username:user.name,
        email:user.email,
        verified:user.verified,
       }})
      
    }catch(err){
        res.status(400).json({message:err.message})
    }
}
  exports.login = async(req,res)=>{
    try{
        const {email,password}=req.body;
        if(!email||!password){
        return res.status(400).json({message:'Please enter email and password'})
        }
         const user = await User.findOne({email})
         if(!user){
             return res.status(400).json({message:'Invalid email '})
         }
         if(!user.verified){
             return res.status(400).json({message:'Please verify your email'})
         }
         const isMatch = await user.passwordMatch(password)
         if(!isMatch){
             return res.status(400).json({message:'Invalid  password'})
         }
       const accessToken = user.AccessToken()
       const refreshToken = user.RefreshToken()

       res.cookie('refreshToken',refreshToken,{
           httpOnly:true,
           secure:true,
           sameSite:'strict',
           maxAge:1000*60*60*24*7,
       })


         res.status(200).json({user:{username:user.name,email:user.email, verified:user.verified},
            accessToken})
    }catch(err){
        res.status(400).json({message:err.message})
    }
}

exports.refreshToken = async (req,res)=>{
    try{
        const refreshToken = req.cookies.refreshToken
        if(!refreshToken){
            return res.status(400).json({message:'Please login'})
        }
        jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET  , async(err,decoded)=>{
            if(err){
                return res.status(400).json({message:'Invalid refresh token'})
            }
            const user = await User.findById(decoded.userId)
            if(!user){
                return res.status(400).json({message:'Invalid refresh token'})
            }
            const newAccessToken = user.AccessToken()
            res.status(200).json({accessToken:newAccessToken})
        })
    }catch(err){
        res.status(500).json({message:err.message})
    }
}
exports.getlogin = async (req,res)=>{
    try{
        const accessToken = req.cookies.accessToken
        if(!accessToken){
            return res.status(400).json({message:'Please login'})
            
        }
        jwt.verify(accessToken,process.env.ACCESS_TOKEN_SECRET  , async(err,decoded)=>{
            if(err){
                return res.status(400).json({message:'Invalid access token'})
            }
            const user = await User.findById(decoded.userId)
            if(!user){
                return res.status(400).json({message:'Invalid access token'})
            }
            res.status(200).json({user})
        })
    }catch(err){
        res.status(500).json({message:err.message})
    }
}
exports.verifyEmail = async (req,res)=>{
    try{
        const {email,otp}=req.body;
        console.log('Request email:', email, 'Request otp:', otp)

      const otpDoc = await otpModel.findOne({ email }).sort({ createdAt: -1 }).populate('user')
        console.log('Found otpDoc:', otpDoc)

        if(!otpDoc){
            return res.status(400).json({message:'Invalid OTP - doc not found'})
        }

        const isMatch = await bcrypt.compare(otp, otpDoc.otphash)
        console.log('isMatch:', isMatch)

        if(!isMatch){
            return res.status(400).json({message:'Invalid OTP - hash mismatch'})
        }

        await User.findByIdAndUpdate(otpDoc.user._id, { verified: true })
       await otpModel.deleteMany({ email })

        res.status(200).json({
            message:'Email verified',
            user:{
                username: otpDoc.user.name,
                email: otpDoc.user.email,
                verified: true,
            }
        })
    }catch(err){
        res.status(500).json({message:err.message})   
    }
}