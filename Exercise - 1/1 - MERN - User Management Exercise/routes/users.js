const express = require('express');
const User = require('../models/User');
const { validId, validRole, validateFields, hashPassword, publicUser } = require('../utils/users');
const router = express.Router();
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
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted' });
});
module.exports = router;
