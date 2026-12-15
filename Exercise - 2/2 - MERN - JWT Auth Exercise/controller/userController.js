const s=require('../service/userServices');
const {send,fail}=require('../utils/helpers');
exports.addUser=async(req,res)=>send(res,201,'User created successfully',await s.addUser(req.body));
exports.getAllUsers=async(req,res)=>{const data=await s.getAllUsers();return send(res,200,'Users fetched successfully',data,{count:data.length});};
exports.getAUser=async(req,res)=>send(res,200,'User fetched successfully',await s.getAUser(req.params.id));
exports.updateUser=async(req,res)=>send(res,200,'User updated successfully',await s.updateUser(req.params.id,req.body,req.user));
exports.deleteUser=async(req,res)=>{await s.deleteUser(req.params.id);return send(res,200,'User deleted successfully');};
