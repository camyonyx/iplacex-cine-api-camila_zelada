import dns from 'node:dns';
import { MongoClient, ServerApiVersion } from 'mongodb';

// Cadena de conexión al clúster de MongoDB Atlas (Atlas > Connect > Drivers).
// La cadena real se entrega por la variable de entorno MONGODB_URI (en Render, o en un .env local ignorado por Git)
// para no publicar credenciales en el repositorio. Puedes usar un archivo .env con la variable MONGODB_URI
// (Node 22 lo carga con process.loadEnvFile) y así no dejar la clave en el código.
try {
    process.loadEnvFile();
} catch {
    // sin .env: se usa la cadena definida abajo
}

const uri = process.env.MONGODB_URI
    ?? 'mongodb+srv://<usuario>:<password>@<host>/?retryWrites=true&w=majority';

// Algunos routers o proveedores de internet no resuelven registros SRV y Node falla con
// "querySrv ECONNREFUSED". Si pasa, se usan DNS públicos (Google y Cloudflare) solo para esta app.
const hostSrv = uri.startsWith('mongodb+srv://') ? uri.match(/@([^/?]+)/)?.[1] : null;
if (hostSrv && !uri.includes('<')) {
    try {
        await dns.promises.resolveSrv(`_mongodb._tcp.${hostSrv}`);
    } catch {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
}

export const DB_NAME = 'cine-db';

// false mientras queden los marcadores <usuario>, <password> o <host> sin reemplazar
export const uriConfigurada = !uri.includes('<');

export const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
});
