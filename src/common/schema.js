// Validadores por tipo BSON usados por los schemas "Pelicula" y "Actor"
const validadores = {
    string: (v) => typeof v === 'string' && v.trim() !== '',
    int: (v) => Number.isInteger(v),
    bool: (v) => typeof v === 'boolean',
    array: (v) => Array.isArray(v),
    objectId: (v) => typeof v === 'string' && /^[0-9a-fA-F]{24}$/.test(v)
};

/**
 * Construye el documento a guardar usando solo los campos definidos en el schema.
 * - parcial: true => no exige campos obligatorios (útil para $set en updates)
 * Retorna { doc, errores }
 */
export function aplicarSchema(schema, datos, { parcial = false } = {}) {
    const origen = datos ?? {};
    const doc = {};
    const errores = [];

    for (const [campo, def] of Object.entries(schema)) {
        if (campo === '_id') continue;

        const valor = origen[campo];

        if (valor === undefined) {
            if (parcial) continue;
            if (def.requerido) {
                errores.push(`El campo "${campo}" es obligatorio`);
            } else if (def.porDefecto !== undefined) {
                doc[campo] = structuredClone(def.porDefecto);
            }
            continue;
        }

        if (!validadores[def.bsonType](valor)) {
            errores.push(`El campo "${campo}" debe ser de tipo ${def.bsonType}`);
            continue;
        }

        doc[campo] = valor;
    }

    return { doc, errores };
}
