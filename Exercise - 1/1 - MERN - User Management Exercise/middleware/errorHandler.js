function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Invalid JSON request body' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ message: 'Request body too large' });
    }
    if (error.code === 11000) {
        return res.status(409).json({ message: 'A record with these values already exists' });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid input' });
    }
    console.error('Request failed:', error.name);
    return res.status(500).json({ message: 'Internal server error' });
}
module.exports = errorHandler;
