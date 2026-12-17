const s=require('../service/authServices'),token=require('../utils/generateToken');const {ok,safe}=require('../utils/http');
const options={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/'};
exports.register=async(req,res)=>ok(res,'User registered successfully',await s.register(req.body||{}),201);
exports.login=async(req,res)=>{const user=await s.login(req.body||{});const t=token(user._id);const {exp,iat}=require('jsonwebtoken').decode(t);res.cookie('token',t,{...options,maxAge:(exp-iat)*1000});ok(res,'Login successful',user)};
exports.logout=(req,res)=>{res.clearCookie('token',options);ok(res,'Logged out successfully')};
exports.me=(req,res)=>ok(res,undefined,safe(req.user));
