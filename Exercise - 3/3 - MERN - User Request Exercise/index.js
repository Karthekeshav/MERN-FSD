require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const User = require('./models/User');
const DatasetAccess = require('./models/DatasetAccess');

async function startServer() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing');
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error('JWT_SECRET must be at least 32 characters');
    }
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([User.init(), DatasetAccess.init()]);
    const port = process.env.PORT || 5003;
    app.listen(port, '0.0.0.0', () => console.log(`API listening on port ${port}`));
}
if (require.main === module) {
    startServer().catch(error => {
        console.error('Startup failed:', error.name);
        process.exit(1);
    });
}
module.exports = { app, startServer };
