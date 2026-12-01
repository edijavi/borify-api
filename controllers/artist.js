'use strict'
var path = require('path');
var fs = require('fs');

var Artist = require('../models/artist');
var Album = require('../models/album');
var Song = require('../models/song');

function getArtist(req, res) {
  var artistId = req.params.id;

  Artist.findById(artistId, (err, artist) => {
    if (err) {
      res.status(500).send({
        mesage: 'Error en la peticion'
      });
    } else {
      if (!artist) {
        res.status(404).send({
          mesage: 'El artista no existe'
        });
      } else {
        res.status(200).send({
          artist
        });
      }
    }
  });
}

async function getArtists(req, res) {
  const page = Number(req.params.page || 1);
  const itemsPerPage = 3;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(page * itemsPerPage)) {
    return res.status(400).send({mesage: 'Página no válida'});
  }
  try {
    const [artists, total] = await Promise.all([
      Artist.find().sort('name').skip((page - 1) * itemsPerPage).limit(itemsPerPage),
      Artist.countDocuments()
    ]);
    return res.status(200).send({total_items: total, artists});
  } catch (error) {
    return res.status(500).send({mesage: 'Error en la peticion'});
  }
}

function saveArtist(req, res) {
  var artist = new Artist();

  var params = req.body;
  artist.name = params.name;
  artist.description = params.description;
  artist.image = 'null';

  artist.save((err, artistStored) => {
    if (err) {
      res.status(500).send({
        mesage: 'Error al guardar el artista'
      });
    } else {
      if (!artistStored) {
        res.status(404).send({
          mesage: 'El artista no ha sido guardado'
        });
      } else {
        res.status(200).send({
          artist: artistStored
        });
      }
    }
  });

}

function updateArtist(req, res) {
  var artistId = req.params.id;
  var update = req.body;

  Artist.findByIdAndUpdate(artistId, update, (err, artistUpdated) => {
    if (err) {
      res.status(500).send({
        mesage: 'Error al guardar el artista'
      });
    } else {
      if (!artistUpdated) {
        res.status(404).send({
          mesage: 'El artista no ha sido actualizado'
        });
      } else {
        res.status(200).send({
          artist: artistUpdated
        });
      }
    }
  });
}

function deleteArtist(req, res) {
  var artistId = req.params.id;
  Artist.findByIdAndRemove(artistId, (err, artistRemoved) => {
    if (err) {
      res.status(500).send({
        mesage: 'Error al elimianr el artista'
      });
    } else {
      if (!artistRemoved) {
        res.status(404).send({
          mesage: 'El artista no ha sido eliminado'
        });
      } else {
        Album.find({
          artist: artistRemoved._id
        }).remove((err, albumRemoved) => {
          if (err) {
            res.status(500).send({
              mesage: 'Error al eliminar el album'
            });
          } else {
            if (!albumRemoved) {
              res.status(404).send({
                mesage: 'El album no ha sido eliminado'
              });
            } else {
              Song.find({
                album: albumRemoved._id
              }).remove((err, songRomoved) => {
                if (err) {
                  res.status(500).send({
                    mesage: 'Error al eliminar la canción'
                  });
                } else {
                  if (!songRomoved) {
                    res.status(404).send({
                      mesage: 'La canción no ha sido eliminado'
                    });
                  } else {
                    res.status(200).send({
                      artist: artistRemoved
                    });
                  }
                }
              });
            }
          }
        });
      }
    }
  });
}

function uploadImage(req, res) {
  var artistId = req.params.id;
  var file_name = 'No subido...';

  if (req.file) {
    file_name = req.file.filename;

    var ext_split = file_name.split('\.');
    var file_ext = ext_split[1];

    if (file_ext == 'png' || file_ext == 'jpg' || file_ext == 'gif') {
      Artist.findByIdAndUpdate(artistId, {
        image: file_name
      }, (err, artistUpdated) => {
        if (!artistUpdated) {
          res.status(404).send({
            message: 'No se ha podido actualizar'
          });
        } else {
          res.status(200).send({
            artist: artistUpdated
          });
        }
      });

    } else {
      res.status(200).send({
        message: 'Extersion de archivo no permitida'
      });
    }

  } else {
    res.status(200).send({
      message: 'Nos se ha subido ninguna imagen....'
    });
  }
}

function getImageFile(req, res) {
  var imageFile = req.params.imageFile;
  var path_file = './uploads/artists/' + imageFile;

  fs.exists(path_file, function (exists) {
    if (exists) {
      res.sendFile(path.resolve(path_file));

    } else {
      res.status(200).send({
        message: 'No existe la imagen'
      });

    }
  });

}


module.exports = {
  getArtist,
  saveArtist,
  getArtists,
  updateArtist,
  deleteArtist,
  uploadImage,
  getImageFile
};