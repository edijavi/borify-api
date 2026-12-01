'use strict'
var fs = require('fs');
var path = require('path');
var bcrypt = require('bcrypt-nodejs');
var User = require('../models/user');
var jwt = require('../services/jwt');

function pruebas(req, res) {
  res.status(200).send({
    message: 'Probando una accion del controlador de usuarios del API rest con Node y Mongo'
  });
}

function saveUser(req, res){
  var user = new User()

  var params = req.body;
  //test
  console.log("params");  

  user.name = params.name;
  user.surname = params.surname;
  user.email = typeof params.email === 'string' ? params.email.toLowerCase() : undefined;
  user.role = 'ROLE_USER';
  user.image = 'null';

  if (typeof params.password === 'string' && params.password) {
    //Ecriptar la contraseña
    bcrypt.hash(params.password, null, null, function(err, hash){
      if (err) {
        return res.status(500).send({message: 'Error al guardar el usuario'});
      }
      user.password = hash;
      if (user.name != null && user.surname != null && user.email != null) {
        //guardar el usuario 
        user.save((err, userStored) => {
          if (err) {
            res.status(500).send({message: 'Error al guardar el usuario'});           
          } else {
            if (!userStored) {
              res.status(404).send({message: 'No se ha regustrado el usuario'});
            } else{
              res.status(200).send({user: userStored});
            }            
          }
        });
      } else {
        res.status(200).send({message: 'Introduce todos los campos'});
      }
    });
  } else {
    res.status(200).send({message: 'Introduce la contraseña'});
  }
}

function loginUser(req, res) {
  var params = req.body;

  var email = params.email;
  var password = params.password;
  
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).send({message: 'Introduce el correo y la contraseña'});
  }

  User.findOne({email: email.toLowerCase()}, (err, user) => {
    if(err){
      res.status(500).send({message: 'Error en la peticion'});
    } else {
      if (!user) {
        res.status(404).send({message: 'EL usuario no existe'});
      } else {
        //Comprobar la contraseña
        bcrypt.compare(password, user.password, function(_err, check){
          if (check) {
            //devolver los datos del usuario logeado
            if (params.gethash) {
              //devolver un token de jwt
              res.status(200).send({
                token: jwt.createToken(user)
              })
            } else {
              res.status(200).send({user});
            }
          } else {
            res.status(404).send({message: 'EL usuario no se ha podido logarse'});
          }
        });
      }
    }
  });
}

function updateUser(req, res){
  var userId = req.params.id;
  var update = {};
  ['name', 'surname', 'email'].forEach(function(field) {
    if (typeof req.body[field] === 'string') {
      update[field] = field === 'email' ? req.body[field].toLowerCase() : req.body[field];
    }
  });

  if (Object.keys(update).length === 0) {
    return res.status(400).send({message: 'No hay campos de perfil válidos'});
  }

  User.findByIdAndUpdate(userId, {$set: update}, {new: true, runValidators: true}, (err, userUpdated) =>{
    if (err) {
      res.status(500).send({message: 'Error al actulizar el ususario'});
      
    } else {
      if (!userUpdated) {
        res.status(404).send({message: 'No se ha podido actualizar'});    
      } else {
        res.status(200).send({user: userUpdated});
      }      
    }
  });
}

function uploadImage(req, res) {
  var userId = req.params.id;
  var file_name = 'No subido...........';

  if (req.files && req.files.image && req.files.image.path) {
    file_name = path.basename(req.files.image.path);
    var file_ext = path.extname(file_name).slice(1).toLowerCase();
    
    if (file_ext == 'png' || file_ext == 'jpg' || file_ext == 'gif') {
      User.findByIdAndUpdate(userId, {image: file_name}, (err, userUpdated) => {
        if (!userUpdated) {
          res.status(404).send({message: 'No se ha podido actualizar'});    
        } else {
          res.status(200).send({image: file_name, user: userUpdated});
        }
      });
      
    } else {
      res.status(200).send({message: 'Extersion de archivo no permitida'});    
    }  
    
  } else {
    res.status(200).send({message: 'Nos se ha subido ninguna imagen....'});    
  }  
}

function getImageFile(req, res) {
  var imageFile = req.params.imageFile;
  var path_file = './uploads/users/'+imageFile;

  fs.exists(path_file, function(exists){
    if (exists) {
      res.sendFile(path.resolve(path_file));
      
    } else {
      res.status(200).send({message: 'No existe la imagen'});
      
    }
  });
  
}

module.exports = {
  pruebas,
  saveUser,
  loginUser,
  updateUser,
  uploadImage,
  getImageFile
};