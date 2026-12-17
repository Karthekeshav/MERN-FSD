const User=require('../model/userSchema');const {fail,idOK,safe}=require('../utils/http');const {validateUser}=require('../utils/validators');
function validate(body,required=[]){const errors=validateUser(body,required);if(errors.length)fail(400,'Validation failed',errors)}
async function one(id){if(!idOK(id))fail(400,'Invalid user id');const u=await User.findById(id);if(!u)fail(404,'User not found');return u}
async function create(body){validate(body,['name','email','password','age']);return safe(await User.create(body))}
async function update(id,body){if(!Object.keys(body).length)fail(400,'No fields provided to update');validate(body);const u=await one(id);Object.assign(u,body);await u.save();return safe(u)}
module.exports={one,create,update,list:async()=> (await User.find()).map(safe),remove:async id=>{const u=await one(id);await u.deleteOne()}};
