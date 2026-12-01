'use strict'

var jwt = require('jwt-simple');
var moment = require('moment');
const SECRET_KEY = process.env.JWT_SECRET;
if (!SECRET_KEY || Buffer.byteLength(SECRET_KEY, 'utf8') < 32) {
  throw new Error('JWT_SECRET must be at least 32 bytes');
}

exports.createToken = function (user) {
  var payload = {
    sub: user._id,
    name: user.name,
    surname: user.surname,
    email: user.email,
    role: user.role,
    image: user.image,
    iat: moment().unix(),
    exp: moment().add(30, 'days').unix()
  };
  return jwt.encode(payload, SECRET_KEY, 'HS256')
};

exports.verifyToken = function (token) {
  var payload = jwt.decode(token, SECRET_KEY, false, 'HS256');
  if (typeof payload.sub !== 'string' || !Number.isFinite(payload.exp) || payload.exp <= moment().unix()) {
    throw new Error('Invalid token claims');
  }
  return payload;
};
