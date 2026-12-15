require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { validEmail, validPassword, hashPassword } = require('../utils/users');
(async () => {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!process.env.MONGODB_URI || !validEmail(email) || !validPassword(password)) throw new Error('Set MONGODB_URI, ADMIN_EMAIL and a strong ADMIN_PASSWORD');
    await mongoose.connect(process.env.MONGODB_URI);
    await User.init();
    const normalized = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalized });
    if (existing) {
        if (existing.role !== 'ADMIN') throw new Error('Email belongs to a regular user; choose a different admin email');
        console.log('Administrator already exists; password unchanged.');
    } else {
        await User.create({name:'Site Admin',email:normalized,passwordHash:await hashPassword(password),role:'ADMIN'});
        console.log('Administrator created. Remove ADMIN_PASSWORD from .env.');
    }
})().catch(e => { console.error('Admin setup failed:', e.message); process.exitCode=1; }).finally(() => mongoose.disconnect());
