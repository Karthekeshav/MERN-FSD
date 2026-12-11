const service = require("../service/userServices");

const addUser = async (req, res, next) => {
    try {
        const user = await service.addUser(req.body);
        res.status(201).json(user);
    } catch (err) {
        next(err);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const users = await service.getAllUsers();
        res.status(200).json(users);
    } catch (err) {
        next(err);
    }
};

const getAUser = async (req, res, next) => {
    try {
        const user = await service.getAUser(req.params.id);
        res.status(200).json(user);
    } catch (err) {
        next(err);
    }
};

const updateUser = async (req, res, next) => {
    try {
        const user = await service.updateUser(
            req.params.id,
            req.body
        );
        res.status(200).json(user);
    } catch (err) {
        next(err);
    }
};

const deleteUser = async (req, res, next) => {
    try {
        await service.deleteUser(req.params.id);
        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (err) {
        next(err);
    }
};

const patchUser = async (req, res, next) => {
    try {
        const user = await service.patchUser(
            req.params.id,
            req.body
        );
        res.status(200).json(user);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser,
    patchUser
};