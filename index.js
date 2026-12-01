'use strict'
var mongoose = require('mongoose');
var app = require('./app');
var port = process.env.PORT || 3977;

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required');
}

mongoose.Promise = global.Promise;
mongoose.connect(process.env.MONGODB_URI,
  { useNewUrlParser: true, useUnifiedTopology: true, useFindAndModify: false}, (err, res) => {
  if (err){
    throw err;
  }else{
    console.log("La base de datos está corriendo correctamente");

    app.listen(port, function (){
      console.log("Servidor del API rest de música escuchando en http://localhost:"+port);
    });    
  }
});