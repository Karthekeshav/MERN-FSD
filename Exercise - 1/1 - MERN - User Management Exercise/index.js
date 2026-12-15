require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const User = require('./models/User');

async function startServer() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing');
    await mongoose.connect(process.env.MONGODB_URI);
    await User.init();
    const port = process.env.PORT || 5001;
    app.listen(port, '127.0.0.1', () => console.log(`API listening on port ${port}`));
}
if (require.main === module) {
    startServer().catch(error => {
        console.error('Startup failed:', error.name);
        process.exit(1);
    });
}
module.exports = { app, startServer };
