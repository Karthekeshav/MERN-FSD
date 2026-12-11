const User = require("../model/userSchema");

const fields = ["name", "email", "password", "age"];

const error = (message, statusCode) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

const validate = (data, full = false) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw error("Invalid request body", 400);
    }

    const keys = Object.keys(data);

    if (!keys.length || keys.some(key => !fields.includes(key))) {
        throw error("Invalid user fields", 400);
    }

    if (full && fields.some(key => data[key] === undefined)) {
        throw error("All fields are required", 400);
    }
};

const addUser = async (data) => {
    validate(data, true);
    return await User.create(data);
};

const getAllUsers = async () => {
    return await User.find();
};

const getAUser = async (id) => {
    const user = await User.findById(id);

    if (!user) throw error("User not found", 404);

    return user;
};

const updateUser = async (id, data) => {
    validate(data, true);

    const user = await User.findById(id).select("+password");

    if (!user) throw error("User not found", 404);

    Object.assign(user, data);

    return await user.save();
};

const deleteUser = async (id) => {
    const user = await User.findByIdAndDelete(id);

    if (!user) throw error("User not found", 404);

    return user;
};

const patchUser = async (id, data) => {
    validate(data);

    const user = await User.findById(id).select("+password");

    if (!user) throw error("User not found", 404);

    Object.assign(user, data);

    return await user.save();
};

module.exports = {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser,
    patchUser
};