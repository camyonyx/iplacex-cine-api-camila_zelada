// Schema "Actor"
export const Actor = {
    _id: { bsonType: 'objectId' },
    idPelicula: { bsonType: 'string', requerido: true },
    nombre: { bsonType: 'string', requerido: true },
    edad: { bsonType: 'int', requerido: true },
    estaRetirado: { bsonType: 'bool', requerido: true },
    premios: { bsonType: 'array', porDefecto: [] }
};
