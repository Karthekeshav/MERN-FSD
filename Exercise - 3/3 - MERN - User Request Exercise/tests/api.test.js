require('dotenv').config();
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Never fall back to MONGODB_URI. Always use a fresh, randomly named database.
const uri = process.env.MONGODB_TEST_URI;
const dbName = `mdsa_test_${randomBytes(8).toString('hex')}`;
process.env.JWT_SECRET = randomBytes(48).toString('hex');
process.env.FRONTEND_URL = 'https://frontend.example.test';
process.env.TRUST_PROXY_HOPS = '0';
const app = require('../app');
const User = require('../models/User');
const DatasetAccess = require('../models/DatasetAccess');
const { hashPassword } = require('../utils/users');

test('MDSA API integration suite', { timeout: 120000 }, async t => {
    assert.ok(uri, 'Set MONGODB_TEST_URI in .env to a test-capable MongoDB Atlas URI');
    let server;
    t.after(async () => {
        if (server) await new Promise(resolve => server.close(resolve));
        try {
            if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
                await mongoose.connection.dropDatabase();
            }
        } finally { await mongoose.disconnect(); }
    });
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 15000 });
    await Promise.all([User.init(), DatasetAccess.init()]);
    server = await new Promise(resolve => {
        const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    async function call(method, path, body, token, extraHeaders = {}) {
        const headers = { ...extraHeaders };
        if (token) headers.Authorization = `Bearer ${token}`;
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        const response = await fetch(base + path, { method, headers,
            body: body === undefined ? undefined : JSON.stringify(body) });
        const data = await response.json().catch(() => null);
        return { status: response.status, data, headers: response.headers };
    }
    async function expect(status, method, path, body, token) {
        const r = await call(method, path, body, token);
        assert.equal(r.status, status, `${method} ${path}: ${JSON.stringify(r.data)}`);
        return r.data;
    }
    const password = 'Test-only-password!123';
    const admin = await User.create({ name: 'Test Admin', email: 'admin@example.test',
        passwordHash: await hashPassword(password), role: 'ADMIN' });
    let adminToken, userToken, userId, datasetId, extraUserId;
    await t.test('health and CORS', async () => {
        const health = await expect(200, 'GET', '/api/health');
        assert.equal(health.database, 'connected');
        const cors = await call('OPTIONS', '/api/users', undefined, undefined, {
            Origin: 'https://frontend.example.test', 'Access-Control-Request-Method': 'GET',
            'Access-Control-Request-Headers': 'authorization'
        });
        assert.equal(cors.status, 204);
        assert.equal(cors.headers.get('access-control-allow-origin'), 'https://frontend.example.test');
        const denied = await call('GET', '/api/health', undefined, undefined, { Origin: 'https://untrusted.example.test' });
        assert.equal(denied.headers.get('access-control-allow-origin'), null);
        assert.equal(denied.headers.get('x-content-type-options'), 'nosniff');
    });
    await t.test('registration, validation, duplicate email and role escalation prevention', async () => {
        const registered = await expect(201, 'POST', '/api/auth/register', {
            name: 'Test Student', email: 'student@example.test', password, age: 20, role: 'ADMIN'
        });
        userId = registered.user.id;
        assert.equal(registered.user.role, 'USER');
        assert.equal(registered.user.age, 20);
        assert.equal(registered.user.passwordHash, undefined);
        const stored = await User.findById(userId).select('+passwordHash');
        assert.notEqual(stored.passwordHash, password);
        await expect(409, 'POST', '/api/auth/register', { name: 'Duplicate', email: 'STUDENT@example.test', password });
        await expect(400, 'POST', '/api/auth/register', { name: 'Bad', email: 'invalid', password });
        await expect(400, 'POST', '/api/auth/register', { name: 'Bad', email: 'bad@example.test', password: '123' });
        await expect(400, 'POST', '/api/auth/register', { name: 'Bad', email: 'bad@example.test', password, age: -1 });
    });
    await t.test('login, JWT validation and role enforcement', async () => {
        adminToken = (await expect(200, 'POST', '/api/auth/login', { email: admin.email, password })).token;
        userToken = (await expect(200, 'POST', '/api/auth/login', { email: 'student@example.test', password })).token;
        await expect(401, 'POST', '/api/auth/login', { email: admin.email, password: 'incorrect' });
        await expect(401, 'GET', '/api/users');
        await expect(401, 'GET', '/api/users', undefined, 'invalid-token');
        const expired = jwt.sign({ ver: 0 }, process.env.JWT_SECRET, { subject: userId,
            issuer: 'data-access-control-api', audience: 'data-access-control-client', expiresIn: -1 });
        await expect(401, 'GET', '/api/auth/me', undefined, expired);
        await expect(403, 'GET', '/api/users', undefined, userToken);
        await expect(403, 'POST', '/api/datasets', { title: 'Forbidden' }, userToken);
        await expect(403, 'POST', '/api/access', {}, userToken);
        const me = await expect(200, 'GET', '/api/auth/me', undefined, userToken);
        assert.equal(me.user.id, userId);
    });
    await t.test('administrator user CRUD and input validation', async () => {
        const created = await expect(201, 'POST', '/api/users', { name: 'Extra', email: 'extra@example.test', password, age: 21 }, adminToken);
        extraUserId = created.user.id;
        const all = await expect(200, 'GET', '/api/users', undefined, adminToken);
        assert.equal(all.users.length, 3);
        const regular = await expect(200, 'GET', '/api/users?role=USER', undefined, adminToken);
        assert.equal(regular.users.length, 2);
        assert.ok(regular.users.every(u => u.role === 'USER' && !Object.hasOwn(u, 'passwordHash')));
        await expect(200, 'GET', `/api/users/${extraUserId}`, undefined, adminToken);
        await expect(400, 'GET', '/api/users/not-an-id', undefined, adminToken);
        const patched = await expect(200, 'PATCH', `/api/users/${extraUserId}`, { age: 22 }, adminToken);
        assert.equal(patched.user.age, 22);
        assert.equal(patched.user.name, 'Extra');
        const replaced = await expect(200, 'PUT', `/api/users/${extraUserId}`, { name: 'Updated', email: 'updated@example.test', role: 'USER', age: 23 }, adminToken);
        assert.equal(replaced.user.name, 'Updated');
        await expect(400, 'PUT', `/api/users/${extraUserId}`, { name: 'Incomplete' }, adminToken);
        await expect(400, 'PATCH', `/api/users/${extraUserId}`, { passwordHash: 'injected' }, adminToken);
        await expect(409, 'PATCH', `/api/users/${admin.id}`, { role: 'USER' }, adminToken);
        await expect(409, 'DELETE', `/api/users/${admin.id}`, undefined, adminToken);
    });
    await t.test('dataset access, grant, duplicate grant, revoke and deletion cleanup', async () => {
        const created = await expect(201, 'POST', '/api/datasets', { title: 'Example dataset', description: 'Test data' }, adminToken);
        datasetId = created.dataset._id;
        await expect(403, 'PATCH', `/api/datasets/${datasetId}`, {title:'Forbidden'}, userToken);
        const updated = await expect(200, 'PATCH', `/api/datasets/${datasetId}`, {title:'Updated dataset'}, adminToken);
        assert.equal(updated.dataset.title, 'Updated dataset');
        const before = await expect(200, 'GET', '/api/datasets', undefined, userToken);
        assert.equal(before.datasets.length, 0);
        await expect(403, 'GET', `/api/datasets/${datasetId}`, undefined, userToken);
        await expect(400, 'POST', '/api/access', { userId: 'invalid', datasetId }, adminToken);
        await expect(201, 'POST', '/api/access', { userId, datasetId }, adminToken);
        await expect(409, 'POST', '/api/access', { userId, datasetId }, adminToken);
        await expect(403, 'GET', '/api/access', undefined, userToken);
        const mappings = await expect(200, 'GET', '/api/access', undefined, adminToken);
        assert.equal(mappings.assignments.length, 1);
        const after = await expect(200, 'GET', '/api/datasets', undefined, userToken);
        assert.equal(after.datasets.length, 1);
        await expect(200, 'GET', `/api/datasets/${datasetId}`, undefined, userToken);
        await expect(200, 'DELETE', `/api/access/${datasetId}/${userId}`, undefined, adminToken);
        await expect(403, 'GET', `/api/datasets/${datasetId}`, undefined, userToken);
        assert.equal((await expect(200, 'GET', '/api/datasets', undefined, userToken)).datasets.length,0);
        await expect(201, 'POST', '/api/access', { userId: extraUserId, datasetId }, adminToken);
        await expect(200, 'DELETE', `/api/users/${extraUserId}`, undefined, adminToken);
        await expect(404, 'GET', `/api/users/${extraUserId}`, undefined, adminToken);
        assert.equal(await DatasetAccess.countDocuments({ userId: extraUserId }), 0);
    });
    await t.test('password update invalidates old tokens', async () => {
        await expect(200, 'PATCH', `/api/users/${userId}`, { password: 'Changed-test-password!123' }, adminToken);
        await expect(401, 'GET', '/api/auth/me', undefined, userToken);
        await expect(401, 'POST', '/api/auth/login', { email: 'student@example.test', password });
        const fresh = await expect(200, 'POST', '/api/auth/login', { email: 'student@example.test', password: 'Changed-test-password!123' });
        await expect(200, 'GET', '/api/auth/me', undefined, fresh.token);
    });
    await t.test('rate limiting blocks repeated login attempts', async () => {
        let blocked = false;
        for (let i = 0; i < 31; i++) {
            // Invalid input is inexpensive and still counts against the limiter.
            const r = await call('POST', '/api/auth/login', { email: 'invalid', password: 'x' });
            if (r.status === 429) { blocked = true; break; }
        }
        assert.ok(blocked, 'Expected a 429 rate-limit response');
    });
});
