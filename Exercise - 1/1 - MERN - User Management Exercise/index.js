require('dotenv').config();const connect=require('./config/db');const User=require('./model/userSchema');const app=require('./app');
(async()=>{try{await connect();await User.init();app.listen(process.env.PORT||5000,()=>console.log('Server is running'));}catch(e){console.error('Startup failed:',e.message);process.exit(1);}})();
