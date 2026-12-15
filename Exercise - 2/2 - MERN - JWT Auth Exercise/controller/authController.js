const s=require('../service/authServices');const generateToken=require('../utils/generateToken');const jwt=require('jsonwebtoken');const {send}=require('../utils/helpers');
const cookieOptions=()=>({httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/'});
exports.register=async(req,res)=>send(res,201,'User registered successfully',await s.register(req.body));
exports.login=async(req,res)=>{const user=await s.login(req.body);const token=generateToken(user._id);const {exp,iat}=jwt.decode(token);res.cookie('token',token,{...cookieOptions(),maxAge:(exp-iat)*1000});return send(res,200,'Login successful',user);};
exports.logout=(req,res)=>{res.clearCookie('token',cookieOptions());return send(res,200,'Logged out successfully');};
exports.me=(req,res)=>send(res,200,null,req.user);
