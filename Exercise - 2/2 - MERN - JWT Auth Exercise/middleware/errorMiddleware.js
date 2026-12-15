module.exports=function errorMiddleware(err,req,res,next){
 if(res.headersSent) return next(err);
 let status=err.statusCode||500, message=status<500?err.message:'Internal server error', errors=err.errors;
 if(err.name==='ValidationError'){status=400;message='Validation failed';errors=Object.values(err.errors).map(e=>e.message);}
 else if(err.code===11000){status=409;message='Email already exists';errors=undefined;}
 else if(err.name==='CastError'){status=400;message='Invalid user id';}
 else if(err.name==='TokenExpiredError'){status=401;message='Token expired, please login again';}
 else if(err.name==='JsonWebTokenError'){status=401;message='Invalid token';}
 else if(err.type==='entity.parse.failed'){status=400;message='Invalid JSON body';}
 if(status>=500) console.error(err.name);
 res.status(status).json({success:false,message,...(Array.isArray(errors)?{errors}:{})});
};
