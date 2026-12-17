const email=v=>typeof v==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const password=v=>typeof v==='string'&&v.length>=8&&Buffer.byteLength(v)<=72&&/[A-Z]/.test(v)&&/[a-z]/.test(v)&&/[^a-zA-Z0-9\s]/.test(v);
const age=v=>Number.isInteger(v)&&v>=18;
const name=v=>typeof v==='string'&&v.trim().length>0;
const role=v=>['USER','ADMIN'].includes(v);
const checks={name,email,password,age,role};
function validateUser(body,required=[]){const errors=[];for(const key of required)if(!Object.hasOwn(body,key))errors.push(key+' is required');for(const key of Object.keys(body)){if(!checks[key]||!checks[key](body[key]))errors.push('Invalid '+key)}return errors}
module.exports={email,password,age,name,role,validateUser};
