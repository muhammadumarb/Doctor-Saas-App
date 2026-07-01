 require('dotenv').config();
 const express = require("express")
const connectDB = require("./confiq/db")
connectDB();
const app = express()
const Userrouter = require('./router/auth.router')
const cookieParser = require('cookie-parser');




app.use(express.json())
app.use(cookieParser())
app.use('/api/auth', Userrouter )










app.listen(3000,()=>{
    console.log("server running 3000");
    
})