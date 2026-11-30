// Schema "Pelicula"
export const Pelicula = {
    _id: { bsonType: 'objectId' },
    nombre: { bsonType: 'string', requerido: true },
    generos: { bsonType: 'array', requerido: true },
    anioEstreno: { bsonType: 'int', requerido: true }
};
