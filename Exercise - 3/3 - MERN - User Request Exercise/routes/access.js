const express = require('express');
const User = require('../models/User');
const Dataset = require('../models/Dataset');
const DatasetAccess = require('../models/DatasetAccess');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');
const { validId } = require('../utils/users');
const router = express.Router();
router.use(requireAuth, requireAdmin);
router.post('/', async (req, res) => {
    const { userId, datasetId } = req.body || {};
    if (!validId(userId) || !validId(datasetId)) return res.status(400).json({ message: 'Provide valid userId and datasetId' });
    const [user, dataset] = await Promise.all([User.findById(userId), Dataset.findById(datasetId)]);
    if (!user || !dataset) return res.status(404).json({ message: 'User or dataset not found' });
    if (user.role !== 'USER') return res.status(400).json({ message: 'Assign datasets to a USER account' });
    const assignment = await DatasetAccess.create({ userId: user._id, datasetId: dataset._id, grantedBy: req.user._id });
    return res.status(201).json({ message: 'Dataset access granted', assignment });
});
router.get('/', async (req, res) => {
    const assignments = await DatasetAccess.find().sort({ grantedAt: -1 })
        .populate('userId', 'name email role').populate('datasetId', 'title').populate('grantedBy', 'name email');
    return res.json({ assignments });
});
router.delete('/:datasetId/:userId', async (req, res) => {
    const { datasetId, userId } = req.params;
    if (!validId(datasetId) || !validId(userId)) return res.status(400).json({ message: 'Provide valid dataset and user IDs' });
    const assignment = await DatasetAccess.findOneAndDelete({ datasetId, userId });
    if (!assignment) return res.status(404).json({ message: 'Access assignment not found' });
    return res.json({ message: 'Dataset access revoked' });
});
module.exports = router;
