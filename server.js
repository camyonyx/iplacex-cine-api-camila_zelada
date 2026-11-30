import express from 'express';
import cors from 'cors';
import { client, uriConfigurada } from './src/common/db.js';
import peliculaRoutes from './src/pelicula/routes.js';
import actorRoutes from './src/actor/routes.js';

const PORT = process.env.PORT ?? 3000;
const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Ruta por defecto (solo GET)
app.get('/', (req, res) => {
    return res.status(200).send('Bienvenido al cine Iplacex');
});

// Rutas personalizadas con prefijo /api
app.use('/api', peliculaRoutes);
app.use('/api', actorRoutes);

if (!uriConfigurada) {
    console.error('Error: configura la cadena de conexión de Atlas en src/common/db.js');
    process.exit(1);
}

// El servidor solo se levanta si la conexión a Atlas es exitosa
client.connect()
    .then(() => {
        console.log('Conexión a clúster de Atlas realizada con éxito');

        app.listen(PORT, () => {
            console.log(`Servidor Express escuchando en http://localhost:${PORT}`);
        }).on('error', (err) => {
            console.error('Error al levantar el servidor Express:', err.message);
            process.exit(1);
        });
    })
    .catch((err) => {
        console.error('Error al conectar con el clúster de Atlas:', err.message);
        process.exit(1);
    });
