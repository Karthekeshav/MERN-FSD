module.exports=(err,req,res,next)=>{
if(res.headersSent)return next(err);
let status=err.status||500,message=err.message,errors=err.errors;
if(err.code===11000){status=409;message='Email already exists';errors=undefined}
else if(err.name==='ValidationError'){status=400;message='Validation failed';errors=Object.values(err.errors).map(e=>e.message)}
else if(err.name==='CastError'){status=400;message='Invalid user id';errors=undefined}
else if(status===500){message='Internal server error';errors=undefined}
res.status(status).json({success:false,message,...(Array.isArray(errors)?{errors}:{})});
};
