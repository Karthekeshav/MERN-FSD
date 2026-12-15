require('dotenv').config();
const {test}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const app=require('../app');
const User=require('../models/User');
const dbName='fsd25_test_'+require('crypto').randomBytes(8).toString('hex');
test('FSD-25 stage 1 user CRUD', {timeout:120000}, async t => {
    assert.ok(process.env.MONGODB_TEST_URI,'Set MONGODB_TEST_URI to a test-capable MongoDB URI');
    let server;
    t.after(async()=>{if(server) await new Promise(r=>server.close(r));try {if(mongoose.connection.readyState===1 && mongoose.connection.name===dbName) await mongoose.connection.dropDatabase();} finally {await mongoose.disconnect();}});
    await mongoose.connect(process.env.MONGODB_TEST_URI,{dbName,serverSelectionTimeoutMS:15000}); await User.init();
    server=await new Promise(r=>{const s=app.listen(0,'127.0.0.1',()=>r(s));});
    async function call(status,method,path,body){const r=await fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});const data=await r.json();assert.equal(r.status,status,JSON.stringify(data));return data;}
    await call(200,'GET','/api/health');
    const input={name:'Dataset Student',email:'student@example.test',password:'Test-only-123!',age:20,role:'USER'};
    const created=(await call(201,'POST','/api/users',input)).user;
    const id=created.id;assert.ok(id);assert.equal(created.passwordHash,undefined);
    const stored=await User.findById(id).select('+passwordHash');assert.notEqual(stored.passwordHash,input.password);
    await call(409,'POST','/api/users',input);
    await call(400,'POST','/api/users',{...input,email:'invalid'});
    assert.equal((await call(200,'GET','/api/users')).users.length,1);
    await call(200,'GET',`/api/users/${id}`);
    assert.equal((await call(200,'PATCH',`/api/users/${id}`,{age:21})).user.age,21);
    assert.equal((await call(200,'PUT',`/api/users/${id}`,{name:'Updated',email:input.email,role:'USER',age:22})).user.name,'Updated');
    await call(400,'PATCH',`/api/users/${id}`,{passwordHash:'invalid'});
    await call(200,'DELETE',`/api/users/${id}`);
    await call(404,'GET',`/api/users/${id}`);
});
