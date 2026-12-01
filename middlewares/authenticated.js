'use strict'

var jwt = require('../services/jwt');

exports.ensureAuth = function(req, res, next) {
  var authorization = req.headers.authorization || '';
  var token = authorization.replace(/^Bearer\s+/i, '');
  try {
    req.user = jwt.verifyToken(token);
  } catch (error) {
    return res.status(401).send({message: 'Token no valido'});
  }
  next();
};

exports.ensureOwner = function(req, res, next) {
  if (req.user.sub !== req.params.id) {
    return res.status(403).send({message: 'No puedes modificar este usuario'});
  }
  next();
};
