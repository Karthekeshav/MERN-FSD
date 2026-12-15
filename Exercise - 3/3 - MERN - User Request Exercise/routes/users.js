const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const DatasetAccess = require('../models/DatasetAccess');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');
const { validId, validRole, validateFields, hashPassword, publicUser } = require('../utils/users');
const router = express.Router();
router.use(requireAuth, requireAdmin);
router.param('id', (req, res, next, id) => {
    if (!validId(id)) return res.status(400).json({ message: 'Invalid user ID' });
    next();
});
// Create a user as an administrator. Unlike public registration, this may set role.
router.post('/', async (req, res) => {
    const error = validateFields(req.body, { required: ['name', 'email', 'password'] });
    if (error) return res.status(400).json({ message: error });
    const { name, email, password, age, role = 'USER' } = req.body;
    const user = await User.create({ name, email, passwordHash: await hashPassword(password), age, role });
    return res.status(201).json({ message: 'User created', user: publicUser(user) });
});
// All users by default; use ?role=USER for dataset assignment dropdowns.
router.get('/', async (req, res) => {
    const filter = {};
    if (req.query.role !== undefined) {
        if (!validRole(req.query.role)) return res.status(400).json({ message: 'Invalid role filter' });
        filter.role = req.query.role;
    }
    const users = await User.find(filter).sort({ name: 1 });
    return res.json({ users: users.map(publicUser) });
});
router.get('/:id', async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: publicUser(user) });
});
async function updateUser(req, res, full) {
    const error = validateFields(req.body, { required: full ? ['name', 'email', 'role'] : [] });
    if (error) return res.status(400).json({ message: error });
    if (!Object.keys(req.body).length) return res.status(400).json({ message: 'Provide at least one field' });
    const user = await User.findById(req.params.id).select('+passwordHash +tokenVersion');
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.id === req.user.id && req.body.role === 'USER') {
        return res.status(409).json({ message: 'You cannot remove your own admin role' });
    }
    for (const field of ['name', 'email', 'age', 'role']) {
        if (Object.hasOwn(req.body, field)) user[field] = req.body[field];
    }
    // PUT replaces the profile; omission of password preserves the existing hash.
    if (full && !Object.hasOwn(req.body, 'age')) user.age = undefined;
    if (Object.hasOwn(req.body, 'password')) {
        user.passwordHash = await hashPassword(req.body.password);
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }
    await user.save();
    return res.json({ message: 'User updated', user: publicUser(user) });
}
router.put('/:id', (req, res) => updateUser(req, res, true));
router.patch('/:id', (req, res) => updateUser(req, res, false));
router.delete('/:id', async (req, res) => {
    if (req.params.id.toLowerCase() === req.user.id.toLowerCase()) {
        return res.status(409).json({ message: 'You cannot delete your own account' });
    }
    // Atomic cleanup on MongoDB Atlas (transactions require a replica set).
    const deleted = await mongoose.connection.transaction(async session => {
        const user = await User.findOneAndDelete({ _id: req.params.id }, { session });
        if (!user) return false;
        await DatasetAccess.deleteMany({ userId: user._id }, { session });
        return true;
    });
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted' });
});
module.exports = router;
