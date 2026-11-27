const bcrypt = require('bcrypt');
const { usuario, rol, Sequelize } = require('../models');
const ClaimTypes = require('../config/claimtypes');

const {
    GeneraToken,
    TiempoRestanteToken
} = require('../services/jwttoken.service');

const self = {};

self.login = async function (req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            email.length > 255 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                mensaje: 'Credenciales no válidas.'
            });
        }

        const data = await usuario.findOne({
            where: {
                email: email.trim()
            },
            raw: true,
            attributes: [
                'id',
                'email',
                'nombre',
                'passwordhash',
                [Sequelize.col('rol.nombre'), 'rol']
            ],
            include: [{
                model: rol,
                attributes: []
            }]
        });

        if (!data) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos.'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            data.passwordhash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos.'
            });
        }

        const token = GeneraToken(
            data.email,
            data.nombre,
            data.rol
        );

        req.decodedToken = {
            [ClaimTypes.Name]: data.email,
            [ClaimTypes.GivenName]: data.nombre,
            [ClaimTypes.Role]: data.rol
        };

        await req.bitacora('usuario.login', data.email);

        res.status(200).json({
            email: data.email,
            nombre: data.nombre,
            rol: data.rol,
            jwt: token
        });

    } catch (error) {
        next(error);
    }
};

self.tiempo = async function (req, res, next) {
    try {
        const tiempo = TiempoRestanteToken(req);

        if (tiempo === null) {
            return res.status(401).json({
                mensaje: 'Token no válido o expirado.'
            });
        }

        res.status(200).send(tiempo);

    } catch (error) {
        next(error);
    }
};

module.exports = self;