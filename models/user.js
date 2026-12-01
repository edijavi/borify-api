'use strict'

var mongoose = require('mongoose');
var schema = mongoose.Schema;

var UserSchema = schema({
  name: String,
  surname: String,
  email: String,
  password: String,
  role: String,
  image: String
}, {
  toJSON: {
    transform: function(doc, result) {
      delete result.password;
      return result;
    }
  }
});

module.exports = mongoose.model('User', UserSchema);