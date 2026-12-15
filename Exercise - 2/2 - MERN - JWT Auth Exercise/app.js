const express=require('express');const app=express();const {fail}=require('./utils/helpers');
app.use(express.json());
app.use(require('cookie-parser')());
app.use('/api/auth',require('./routes/authRoute'));
app.get('/health',(req,res)=>res.json({status:'OK',message:'Server is running'}));
app.use('/api/users',require('./routes/userRoute'));
app.use((req,res)=>fail(404,'Route not found'));
app.use(require('./middleware/errorMiddleware'));
module.exports=app;
