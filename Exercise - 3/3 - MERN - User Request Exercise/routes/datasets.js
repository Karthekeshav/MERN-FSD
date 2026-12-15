const express = require('express');
const Dataset = require('../models/Dataset');
const DatasetAccess = require('../models/DatasetAccess');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');
const { validId } = require('../utils/users');
const router = express.Router();
router.use(requireAuth);
router.post('/', requireAdmin, async (req, res) => {
    const { title, description = '' } = req.body || {};
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 120 ||
        typeof description !== 'string' || description.trim().length > 5000) {
        return res.status(400).json({ message: 'Enter a valid title and description' });
    }
    const dataset = await Dataset.create({ title: title.trim(), description: description.trim(), createdBy: req.user._id });
    return res.status(201).json({ message: 'Dataset created', dataset });
});
router.get('/', async (req, res) => {
    let filter = {};
    if (req.user.role !== 'ADMIN') {
        const assignedIds = await DatasetAccess.distinct('datasetId', { userId: req.user._id });
        filter = { _id: { $in: assignedIds } };
    }
    const datasets = await Dataset.find(filter).sort({ createdAt: -1 });
    return res.json({ datasets });
});
router.get('/:id', async (req, res) => {
    const datasetId = req.params.id;
    if (!validId(datasetId)) return res.status(400).json({ message: 'Invalid dataset ID' });
    if (req.user.role !== 'ADMIN' && !await DatasetAccess.exists({ userId: req.user._id, datasetId })) {
        return res.status(403).json({ message: 'You do not have access to this dataset' });
    }
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) return res.status(404).json({ message: 'Dataset not found' });
    return res.json({ dataset });
});
router.patch('/:id', requireAdmin, async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid dataset ID' });
    const input = req.body;
    if (!input || typeof input !== 'object' || Array.isArray(input) || !Object.keys(input).length || Object.keys(input).some(k => !['title', 'description'].includes(k))) {
        return res.status(400).json({ message: 'Provide title or description only' });
    }
    if (Object.hasOwn(input, 'title') && (typeof input.title !== 'string' || !input.title.trim() || input.title.trim().length > 120)) return res.status(400).json({ message: 'Invalid title' });
    if (Object.hasOwn(input, 'description') && (typeof input.description !== 'string' || input.description.trim().length > 5000)) return res.status(400).json({ message: 'Invalid description' });
    const dataset = await Dataset.findByIdAndUpdate(req.params.id, { $set: input }, { new: true, runValidators: true });
    if (!dataset) return res.status(404).json({ message: 'Dataset not found' });
    return res.json({ message: 'Dataset updated', dataset });
});
module.exports = router;
