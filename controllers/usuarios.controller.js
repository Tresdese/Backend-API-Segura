const { usuario, rol, Sequelize } = require('../models');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const self = {};

const atributos = [
    'id',
    'email',
    'nombre',
    [Sequelize.col('rol.nombre'), 'rol']
];

const incluirRol = {
    model: rol,
    attributes: []
};

function emailValido(email) {
    return typeof email === 'string' &&
        email.length <= 255 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function nombreValido(nombre) {
    return typeof nombre === 'string' &&
        nombre.trim().length > 0 &&
        nombre.trim().length <= 255;
}

function passwordValido(password) {
    return typeof password === 'string' &&
        password.length > 0 &&
        Buffer.byteLength(password, 'utf8') <= 72;
}

self.getAll = async function (req, res, next) {
    try {
        const data = await usuario.findAll({
            raw: true,
            attributes: atributos,
            include: [incluirRol]
        });

        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

self.get = async function (req, res, next) {
    try {
        const data = await usuario.findOne({
            where: {
                email: req.params.email
            },
            raw: true,
            attributes: atributos,
            include: [incluirRol]
        });

        if (!data) {
            return res.status(404).send();
        }

        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

self.create = async function (req, res, next) {
    try {
        const { email, password, nombre } = req.body || {};
        const nombreRol = req.body?.rol;

        if (
            !emailValido(email) ||
            !passwordValido(password) ||
            !nombreValido(nombre) ||
            typeof nombreRol !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos del usuario no son válidos.'
            });
        }

        const rolusuario = await rol.findOne({
            where: {
                nombre: nombreRol
            }
        });

        if (!rolusuario) {
            return res.status(400).json({
                mensaje: 'El rol especificado no existe.'
            });
        }

        const existente = await usuario.findOne({
            where: {
                email: email
            }
        });

        if (existente) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado.'
            });
        }

        const data = await usuario.create({
            id: crypto.randomUUID(),
            email: email,
            passwordhash: await bcrypt.hash(password, 10),
            nombre: nombre.trim(),
            rolid: rolusuario.id
        });

        await req.bitacora('usuarios.crear', data.email);

        res.status(201).json({
            id: data.id,
            email: data.email,
            nombre: data.nombre,
            rolid: rolusuario.id,
            rol: rolusuario.nombre
        });

    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado.'
            });
        }

        next(error);
    }
};

self.update = async function (req, res, next) {
    try {
        const email = req.params.email;

        const data = await usuario.findOne({
            where: {
                email: email
            }
        });

        if (!data) {
            return res.status(404).send();
        }

        const cambios = {};
        const body = req.body || {};

        if (body.nombre !== undefined) {
            if (!nombreValido(body.nombre)) {
                return res.status(400).json({
                    mensaje: 'El nombre no es válido.'
                });
            }

            cambios.nombre = body.nombre.trim();
        }

        if (body.email !== undefined) {
            if (!emailValido(body.email)) {
                return res.status(400).json({
                    mensaje: 'El correo electrónico no es válido.'
                });
            }

            cambios.email = body.email;
        }

        if (body.password !== undefined) {
            if (!passwordValido(body.password)) {
                return res.status(400).json({
                    mensaje: 'La contraseña no es válida.'
                });
            }

            cambios.passwordhash = await bcrypt.hash(
                body.password,
                10
            );
        }

        if (body.rol !== undefined) {
            if (typeof body.rol !== 'string') {
                return res.status(400).json({
                    mensaje: 'El rol no es válido.'
                });
            }

            const rolusuario = await rol.findOne({
                where: {
                    nombre: body.rol
                }
            });

            if (!rolusuario) {
                return res.status(400).json({
                    mensaje: 'El rol especificado no existe.'
                });
            }

            if (data.protegido && data.rolid !== rolusuario.id) {
                return res.status(403).json({
                    mensaje: 'No se puede cambiar el rol de un usuario protegido.'
                });
            }

            cambios.rolid = rolusuario.id;
        }

        if (Object.keys(cambios).length === 0) {
            return res.status(400).json({
                mensaje: 'No se proporcionaron datos para actualizar.'
            });
        }

        await data.update(cambios);

        await req.bitacora('usuarios.editar', email);

        res.status(204).send();

    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado.'
            });
        }

        next(error);
    }
};

self.delete = async function (req, res, next) {
    try {
        const email = req.params.email;

        const data = await usuario.findOne({
            where: {
                email: email
            }
        });

        if (!data) {
            return res.status(404).send();
        }

        if (data.protegido) {
            return res.status(403).json({
                mensaje: 'No se pueden eliminar usuarios protegidos.'
            });
        }

        await data.destroy();

        await req.bitacora('usuarios.eliminar', email);

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

module.exports = self;