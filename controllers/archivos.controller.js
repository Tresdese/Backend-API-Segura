const { archivo } = require('../models');
const fs = require('fs').promises;
const path = require('path');

const self = {};

const uploadDir = path.join(__dirname, '..', 'uploads');

const atributos = [
    ['id', 'archivoId'],
    'mime',
    'indb',
    'nombre',
    'size'
];

async function eliminarArchivo(nombre) {
    if (!nombre) return;

    try {
        await fs.unlink(
            path.join(uploadDir, path.basename(nombre))
        );
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error(
                'Error al eliminar el archivo:',
                error.message
            );
        }
    }
}

async function obtenerDatosArchivo(file) {
    const contenido = await fs.readFile(file.path);

    if (
        contenido.length < 3 ||
        contenido[0] !== 0xFF ||
        contenido[1] !== 0xD8 ||
        contenido[2] !== 0xFF
    ) {
        const error = new Error('El archivo no es una imagen JPEG válida.');
        error.statusCode = 400;
        throw error;
    }

    const indb = process.env.FILES_IN_DB === 'true';

    return {
        mime: file.mimetype,
        indb: indb,
        nombre: file.filename,
        size: file.size,
        datos: indb ? contenido : null
    };
}

self.getAll = async function (req, res, next) {
    try {
        const data = await archivo.findAll({
            attributes: atributos
        });

        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

self.getDetalle = async function (req, res, next) {
    try {
        const data = await archivo.findByPk(req.params.id, {
            attributes: atributos
        });

        if (!data) {
            return res.status(404).send();
        }

        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

self.get = async function (req, res, next) {
    try {
        const data = await archivo.findByPk(req.params.id);

        if (!data) {
            return res.status(404).send();
        }

        let imagen = data.datos;

        if (!data.indb) {
            imagen = await fs.readFile(
                path.join(uploadDir, path.basename(data.nombre))
            );
        }

        if (!imagen) {
            return res.status(404).send();
        }

        res.set('X-Content-Type-Options', 'nosniff');

        res.status(200)
            .contentType(data.mime)
            .send(imagen);

    } catch (error) {
        if (error.code === 'ENOENT') {
            return res.status(404).send();
        }

        next(error);
    }
};

self.create = async function (req, res, next) {
    let guardado = false;

    try {
        if (!req.file) {
            return res.status(400).json({
                mensaje: 'El archivo es obligatorio.'
            });
        }

        const datos = await obtenerDatosArchivo(req.file);

        const data = await archivo.create(datos);

        guardado = true;

        if (datos.indb) {
            await eliminarArchivo(req.file.filename);
        }

        await req.bitacora('archivos.crear', data.id);

        res.status(201).json({
            id: data.id,
            mime: data.mime,
            indb: data.indb,
            nombre: data.nombre,
            size: data.size
        });
    } catch (error) {
        if (req.file && !guardado) {
            await eliminarArchivo(req.file.filename);
        }

        next(error);
    }
};

self.update = async function (req, res, next) {
    let guardado = false;

    try {
        if (!req.file) {
            return res.status(400).json({
                mensaje: 'El archivo es obligatorio.'
            });
        }

        const imagen = await archivo.findByPk(req.params.id);

        if (!imagen) {
            await eliminarArchivo(req.file.filename);

            return res.status(404).send();
        }

        const nombreAnterior = imagen.nombre;
        const indbAnterior = imagen.indb;

        const datos = await obtenerDatosArchivo(req.file);

        await imagen.update(datos);

        guardado = true;

        if (datos.indb) {
            await eliminarArchivo(req.file.filename);
        }

        if (!indbAnterior) {
            await eliminarArchivo(nombreAnterior);
        }

        await req.bitacora('archivos.editar', imagen.id);

        res.status(204).send();
    } catch (error) {
        if (req.file && !guardado) {
            await eliminarArchivo(req.file.filename);
        }

        next(error);
    }
};

self.delete = async function (req, res, next) {
    try {
        const imagen = await archivo.findByPk(req.params.id);

        if (!imagen) {
            return res.status(404).send();
        }

        const nombre = imagen.nombre;
        const indb = imagen.indb;

        await imagen.destroy();

        if (!indb) {
            await eliminarArchivo(nombre);
        }

        await req.bitacora('archivos.eliminar', req.params.id);

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

module.exports = self;