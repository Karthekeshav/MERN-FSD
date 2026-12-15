const jwt = require('jsonwebtoken');
const User = require('../models/User');
async function requireAuth(req, res, next) {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '');
    if (!match) return res.status(401).json({ message: 'A Bearer token is required' });
    let payload;
    try {
        payload = jwt.verify(match[1], process.env.JWT_SECRET, {
            algorithms: ['HS256'], issuer: 'data-access-control-api', audience: 'data-access-control-client'
        });
        if (typeof payload !== 'object' || typeof payload.sub !== 'string' ||
            !/^[a-f0-9]{24}$/i.test(payload.sub) || !Number.isInteger(payload.ver)) {
            throw new Error('Invalid token claims');
        }
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
    const user = await User.findById(payload.sub).select('+tokenVersion');
    if (!user || (user.tokenVersion ?? 0) !== payload.ver) {
        return res.status(401).json({ message: 'Session is no longer valid' });
    }
    req.user = user;
    next();
}
module.exports = requireAuth;
