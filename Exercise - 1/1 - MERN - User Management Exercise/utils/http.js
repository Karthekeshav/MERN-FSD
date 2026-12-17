exports.fail=(status,message,errors)=>{throw Object.assign(new Error(message),{status,errors})};
exports.ok=(res,message,data,status=200,extra={})=>res.status(status).json({success:true,...(message?{message}:{}),...(data!==undefined?{data}:{}),...extra});
exports.idOK=id=>typeof id==='string'&&/^[0-9a-f]{24}$/i.test(id);
exports.safe=user=>{const {_id,name,email,age,role,createdAt,updatedAt}=user;return {_id,name,email,age,role,createdAt,updatedAt}};
