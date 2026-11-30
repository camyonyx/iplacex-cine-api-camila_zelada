import express from 'express';
import {
    handleInsertActorRequest,
    handleGetActoresRequest,
    handleGetActorByIdRequest,
    handleGetActoresByPeliculaIdRequest
} from './controller.js';

const ActorRoutes = express.Router();

ActorRoutes.post('/actor', handleInsertActorRequest);
ActorRoutes.get('/actores', handleGetActoresRequest);
ActorRoutes.get('/actor/:id', handleGetActorByIdRequest);
// "/actor/:pelicula" chocaría con "/actor/:id" (mismo patrón), por eso lleva el segmento extra "pelicula"
ActorRoutes.get('/actor/pelicula/:pelicula', handleGetActoresByPeliculaIdRequest);

export default ActorRoutes;
