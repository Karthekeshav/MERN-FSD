const bcrypt = require('bcryptjs');
const validId = value => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
const validPassword = value => typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
const validName = value => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 100;
const validEmail = value => typeof value === 'string' && value.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const validAge = value => Number.isInteger(value) && value >= 0 && value <= 150;
const validRole = value => value === 'USER' || value === 'ADMIN';
const hashPassword = password => bcrypt.hash(password, 12);
function publicUser(user) {
    return { _id: user.id, id: user.id, name: user.name, email: user.email,
        age: user.age, role: user.role, createdAt: user.createdAt, updatedAt: user.updatedAt };
}
function validateFields(body, { required = [], allowed = ['name', 'email', 'password', 'age', 'role'] } = {}) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Expected a JSON object';
    if (Object.keys(body).some(key => !allowed.includes(key))) return 'Unknown user field';
    if (required.some(key => !Object.hasOwn(body, key))) return `Required fields: ${required.join(', ')}`;
    const rules = { name: validName, email: validEmail, password: validPassword, age: validAge, role: validRole };
    for (const key of Object.keys(body)) {
        if (!rules[key](body[key])) return `Invalid ${key}`;
    }
    return null;
}
module.exports = { validId, validPassword, validName, validEmail, validAge, validRole, hashPassword, publicUser, validateFields };
