const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const User = require('../models/User');
const requireAuth = require('../middleware/requireAuth');
const { validName, validEmail, validPassword, validAge, hashPassword, publicUser } = require('../utils/users');
const router = express.Router();
const limit = max => rateLimit({ windowMs: 15 * 60 * 1000, limit: max,
    standardHeaders: 'draft-7', legacyHeaders: false,
    message: { message: 'Too many attempts. Try again later.' }
});
router.post('/register', limit(20), async (req, res) => {
    const { name, email, password, age } = req.body || {};
    if (!validName(name) || !validEmail(email) || !validPassword(password) ||
        (age !== undefined && !validAge(age))) {
        return res.status(400).json({ message: 'Enter a valid name, email, password (8 characters minimum, 72 bytes maximum), and optional age' });
    }
    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(),
        passwordHash: await hashPassword(password), age, role: 'USER' });
    return res.status(201).json({ message: 'Account created', user: publicUser(user) });
});
router.post('/login', limit(30), async (req, res) => {
    const { email, password } = req.body || {};
    if (!validEmail(email) || typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ message: 'Enter a valid email and password' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash +tokenVersion');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ ver: user.tokenVersion ?? 0 }, process.env.JWT_SECRET, {
        algorithm: 'HS256', subject: user.id, expiresIn: '1h',
        issuer: 'data-access-control-api', audience: 'data-access-control-client'
    });
    return res.json({ message: 'Login successful', token, user: publicUser(user) });
});
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
module.exports = router;
