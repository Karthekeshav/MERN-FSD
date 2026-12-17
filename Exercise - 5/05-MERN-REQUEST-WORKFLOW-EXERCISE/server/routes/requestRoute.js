const r=require('express').Router(),c=require('../controller/requestController'),{protect,authorizeRoles:roles}=require('../middleware/authMiddleware');
r.post('/',protect,roles('USER'),c.create);r.get('/my',protect,roles('USER'),c.my);r.get('/',protect,roles('ADMIN'),c.all);r.get('/:id',protect,c.one);r.patch('/:id',protect,c.edit);r.patch('/:id/cancel',protect,c.cancel);r.patch('/:id/status',protect,roles('ADMIN'),c.decide);r.patch('/:id/submit',protect,c.submit);r.delete('/:id',protect,c.discard);
module.exports=r;
