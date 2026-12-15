const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const schema = new mongoose.Schema({
 name:{type:String,required:true,trim:true},
 email:{type:String,required:true,unique:true,trim:true,lowercase:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},
 password:{type:String,required:true,select:false,validate:{validator:function(v){return !this.isModified('password') || (v.length>=8 && Buffer.byteLength(v,'utf8')<=72 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /[^A-Za-z0-9\s]/.test(v));},message:'Password must contain at least 8 characters, uppercase, lowercase and special character (maximum 72 bytes)'}},
 age:{type:Number,required:true,min:[18,'Age must be 18 or above']},
 role:{type:String,enum:['USER','ADMIN'],default:'USER'}
},{timestamps:true,toJSON:{transform(doc,ret){delete ret.password; delete ret.__v; return ret;}}});
schema.pre('save',async function(){if(this.isModified('password')) this.password=await bcrypt.hash(this.password,12);});
module.exports=mongoose.model('User',schema);
