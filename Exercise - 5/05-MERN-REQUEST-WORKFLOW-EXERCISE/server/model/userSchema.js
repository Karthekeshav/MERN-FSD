const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const v=require('../utils/validators');
const schema=new mongoose.Schema({
name:{type:String,required:true,trim:true,validate:v.name},
email:{type:String,required:true,trim:true,lowercase:true,unique:true,validate:v.email},
password:{type:String,required:true,select:false,validate:v.password},
age:{type:Number,required:true,validate:v.age},
role:{type:String,enum:['USER','ADMIN'],default:'USER'}
},{timestamps:true,toJSON:{transform(doc,ret){delete ret.password;return ret}}});
schema.pre('save',async function(){if(this.isModified('password'))this.password=await bcrypt.hash(this.password,12)});
module.exports=mongoose.model('User',schema);
