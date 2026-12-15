const jwt=require('jsonwebtoken');const User=require('../model/userSchema');const {fail}=require('../utils/helpers');
async function protect(req,res,next){const token=req.cookies.token;if(!token)fail(401,'Not authorized, please login');const payload=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});if(!payload||typeof payload.id!=='string'||!/^[a-f0-9]{24}$/i.test(payload.id))fail(401,'Invalid token');const user=await User.findById(payload.id);if(!user)fail(401,'User no longer exists');req.user=user;next();}
const authorizeRoles=(...roles)=>(req,res,next)=>{if(!roles.includes(req.user.role))fail(403,`Access denied: ${roles.join(' or ')} role required`);next();};
function ownProfileOrAdmin(req,res,next){if(req.user.role!=='ADMIN'&&String(req.user._id)!==req.params.id)fail(403,'Access denied: you can only access your own profile');next();}
module.exports={protect,authorizeRoles,ownProfileOrAdmin};
