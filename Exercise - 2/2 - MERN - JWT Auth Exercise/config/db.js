const mongoose=require('mongoose');
module.exports=async function connect(){const uri=process.env.MONGO_URI||process.env.MONGODB_URI;if(!uri)throw new Error('MONGO_URI is required');await mongoose.connect(uri);await mongoose.model('User').init();};
