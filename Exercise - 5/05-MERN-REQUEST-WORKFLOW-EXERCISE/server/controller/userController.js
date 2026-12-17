const s=require('../service/userServices');const {ok,safe,fail}=require('../utils/http');
exports.create=async(req,res)=>ok(res,'User created successfully',await s.create(req.body||{}),201);
exports.list=async(req,res)=>{const data=await s.list();ok(res,'Users fetched successfully',data,200,{count:data.length})};
exports.one=async(req,res)=>ok(res,'User fetched successfully',safe(await s.one(req.params.id)));
exports.update=async(req,res)=>{if(req.user?.role==='USER'&&Object.hasOwn(req.body||{},'role'))fail(403,'Only ADMIN can change a role');ok(res,'User updated successfully',await s.update(req.params.id,req.body||{}))};
exports.remove=async(req,res)=>{await s.remove(req.params.id);ok(res,'User deleted successfully')};
