import { ObjectId } from 'mongodb';
import { client, DB_NAME } from '../common/db.js';
import { aplicarSchema } from '../common/schema.js';
import { Actor } from './actor.js';

const actorCollection = client.db(DB_NAME).collection('actores');
const peliculaCollection = client.db(DB_NAME).collection('peliculas');

export async function handleInsertActorRequest(req, res) {
    const body = { ...(req.body ?? {}) };

    // La película se busca por nombre (nombrePelicula) o, si no viene, por su _id (idPelicula)
    let filtro;
    if (body.nombrePelicula) {
        filtro = { nombre: body.nombrePelicula };
    } else {
        if (typeof body.idPelicula !== 'string') {
            return res.status(400).json({ error: 'Debe indicar idPelicula o nombrePelicula' });
        }
        try {
            filtro = { _id: new ObjectId(body.idPelicula) };
        } catch (error) {
            return res.status(400).json({ error: 'Id mal formado' });
        }
    }

    await peliculaCollection.findOne(filtro)
        .then(async (pelicula) => {
            if (!pelicula) {
                return res.status(404).json({ error: 'La película indicada no existe' });
            }

            body.idPelicula = pelicula._id.toString();
            const { doc, errores } = aplicarSchema(Actor, body);

            if (errores.length > 0) {
                return res.status(400).json({ errores });
            }

            const resultado = await actorCollection.insertOne(doc);
            return res.status(201).json({ _id: resultado.insertedId, ...doc });
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleGetActoresRequest(req, res) {
    await actorCollection.find({}).toArray()
        .then((actores) => {
            return res.status(200).json(actores);
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleGetActorByIdRequest(req, res) {
    let id;
    try {
        id = new ObjectId(req.params.id);
    } catch (error) {
        return res.status(400).json({ error: 'Id mal formado' });
    }

    await actorCollection.findOne({ _id: id })
        .then((actor) => {
            if (!actor) {
                return res.status(404).json({ error: 'Actor no encontrado' });
            }
            return res.status(200).json(actor);
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}

export async function handleGetActoresByPeliculaIdRequest(req, res) {
    let id;
    try {
        id = new ObjectId(req.params.pelicula);
    } catch (error) {
        return res.status(400).json({ error: 'Id mal formado' });
    }

    await peliculaCollection.findOne({ _id: id })
        .then(async (pelicula) => {
            if (!pelicula) {
                return res.status(404).json({ error: 'Película no encontrada' });
            }

            const actores = await actorCollection.find({ idPelicula: id.toString() }).toArray();
            return res.status(200).json(actores);
        })
        .catch((error) => {
            return res.status(500).json({ error: error.message });
        });
}
