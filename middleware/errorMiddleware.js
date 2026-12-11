const errorMiddleware = (err, req, res, next) => {
    let status = err.statusCode || err.status || 500;
    let message = err.message;

    if (err.name === "ValidationError") {
        status = 400;
        message = Object.values(err.errors)
            .map(e => e.message)
            .join(", ");
    }

    if (err.name === "CastError") {
        status = 400;
        message = "Invalid user ID";
    }

    if (err.code === 11000) {
        status = 409;
        message = "Email already exists";
    }

    res.status(status).json({
        success: false,
        message: status === 500
            ? "Internal server error"
            : message
    });
};

module.exports = errorMiddleware;