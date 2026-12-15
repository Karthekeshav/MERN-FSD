function fail(statusCode, message, errors) { throw Object.assign(new Error(message), { statusCode, errors }); }
function id(value, type='user') { if (!/^[a-f0-9]{24}$/i.test(value)) fail(400, `Invalid ${type} id`); }
function body(value) { return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function pick(value, keys) { return Object.fromEntries(keys.filter(k => Object.hasOwn(body(value), k)).map(k => [k,value[k]])); }
function send(res, status, message, data, extra={}) { return res.status(status).json({success:true,...(message?{message}:{}),...(data===undefined?{}:{data}),...extra}); }
module.exports={fail,id,body,pick,send};
