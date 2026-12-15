const User=require('../model/userSchema');
const {fail,id,pick,body}=require('../utils/helpers');
const fields=['name','email','password','age','role'];
function validated(input,keys=fields){const v=pick(input,keys);for(const [k,x] of Object.entries(v)){if((k==='age' && (typeof x!=='number'||!Number.isFinite(x)))||(k!=='age'&&typeof x!=='string'))fail(400,'Validation failed',[`Invalid ${k}`]);}return v;}
async function addUser(input,publicRegistration=false){const v=validated(input,publicRegistration?fields.filter(k=>k!=='role'):fields);if(publicRegistration)v.role='USER';return User.create(v);}
async function getAllUsers(){return User.find();}
async function getAUser(userId){id(userId);const user=await User.findById(userId);if(!user)fail(404,'User not found');return user;}
async function updateUser(userId,input,actor){const user=await getAUser(userId);if(actor && actor.role!=='ADMIN' && Object.hasOwn(body(input),'role'))fail(403,'Only ADMIN can change a role');const v=validated(input);if(!Object.keys(v).length)fail(400,'No fields provided to update');Object.assign(user,v);return user.save();}
async function deleteUser(userId){const user=await getAUser(userId);await user.deleteOne();}
module.exports={addUser,getAllUsers,getAUser,updateUser,deleteUser};
