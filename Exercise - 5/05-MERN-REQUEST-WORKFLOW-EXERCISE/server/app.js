require('dotenv').config();const express=require('express');const app=express();app.use(express.json());app.use(require('cookie-parser')());
app.get('/health',(req,res)=>res.json({status:'OK',message:'Server is running'}));app.get('/api/health',(req,res)=>res.json({status:'OK',message:'Server is running'}));app.use('/api/auth',require('./routes/authRoute'));app.use('/api/requests',require('./routes/requestRoute'));
app.use((req,res)=>res.status(404).json({success:false,message:'Route not found'}));app.use(require('./middleware/errorMiddleware'));module.exports=app;
