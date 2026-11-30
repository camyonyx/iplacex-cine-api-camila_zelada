import { ObjectId } from 'mongodb';
import { client, DB_NAME } from '../common/db.js';
import { aplicarSchema } from '../common/schema.js';
import { Pelicula } from './pelicula.js';

const peliculaCollection = client.db(DB_NAME).collection('peliculas');

export async function handleInsertPeliculaRequest(req, res) {
    const { doc, errores } = aplicarSchema(Pelicula, req.body);

    if (errores.length > 0) {
        return res.status(400).json({ errores });
    }

    await peliculaCollection.insertOne(doc)
        .then((resultado) => {
            return res.status(201).json({ _id: resultado.insertedId, ...doc });
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleGetPeliculasRequest(req, res) {
    await peliculaCollection.find({}).toArray()
        .then((peliculas) => {
            return res.status(200).json(peliculas);
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleGetPeliculaByIdRequest(req, res) {
    let id;
    try {
        id = new ObjectId(req.params.id);
    } catch (error) {
        return res.status(400).json({ error: 'Id mal formado' });
    }

    await peliculaCollection.findOne({ _id: id })
        .then((pelicula) => {
            if (!pelicula) {
                return res.status(404).json({ error: 'Película no encontrada' });
            }
            return res.status(200).json(pelicula);
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleUpdatePeliculaByIdRequest(req, res) {
    let id;
    try {
        id = new ObjectId(req.params.id);
    } catch (error) {
        return res.status(400).json({ error: 'Id mal formado' });
    }

    const { doc, errores } = aplicarSchema(Pelicula, req.body, { parcial: true });

    if (errores.length > 0) {
        return res.status(400).json({ errores });
    }
    if (Object.keys(doc).length === 0) {
        return res.status(400).json({ error: 'No se enviaron campos válidos para actualizar' });
    }

    await peliculaCollection.updateOne({ _id: id }, { $set: doc })
        .then((resultado) => {
            if (resultado.matchedCount === 0) {
                return res.status(404).json({ error: 'Película no encontrada' });
            }
            return res.status(200).json({ mensaje: 'Película actualizada', modificados: resultado.modifiedCount });
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleDeletePeliculaByIdRequest(req, res) {
    let id;
    try {
        id = new ObjectId(req.params.id);
    } catch (error) {
        return res.status(400).json({ error: 'Id mal formado' });
    }

    await peliculaCollection.deleteOne({ _id: id })
        .then((resultado) => {
            if (resultado.deletedCount === 0) {
                return res.status(404).json({ error: 'Película no encontrada' });
            }
            return res.status(200).json({ mensaje: 'Película eliminada' });
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}
