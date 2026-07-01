const express = require('express')
const router = express.Router()
const {register,login,refreshToken,getlogin,verifyEmail} = require('../controllers/auth.contrller')



router.get('/login',getlogin)


router.post ('/register', register)
router.post('/login',login)
router.post('/refreshToken',refreshToken)
router.post('/verify',verifyEmail)






module.exports = router