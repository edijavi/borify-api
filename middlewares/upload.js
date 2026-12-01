'use strict';

const crypto = require('crypto');
const path = require('path');
const multer = require('multer');

module.exports = function upload(directory, field, extensions) {
  return multer({
    storage: multer.diskStorage({
      destination: './uploads/' + directory,
      filename(req, file, done) {
        const extension = path.extname(file.originalname).toLowerCase();
        done(null, crypto.randomBytes(16).toString('hex') + extension);
      }
    }),
    fileFilter(req, file, done) {
      done(null, extensions.includes(path.extname(file.originalname).toLowerCase()));
    },
    limits: {files: 1, parts: 10, fileSize: 25 * 1024 * 1024}
  }).single(field);
};
