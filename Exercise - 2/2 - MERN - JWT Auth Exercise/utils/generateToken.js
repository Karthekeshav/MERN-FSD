const jwt=require('jsonwebtoken');
function generateToken(id){return jwt.sign({id:String(id)},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:process.env.JWT_EXPIRES_IN||'1d'});}
module.exports=generateToken;
