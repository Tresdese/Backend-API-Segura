const { categoria } = require('../models');
const { body, validationResult } = require('express-validator');

const self = {};

self.categoriaValidator = [
    body('nombre')
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage('El nombre es obligatorio.')
        .isLength({ max: 255 })
];

self.getAll = async function (req, res, next) {
    try {
        const data = await categoria.findAll({
            attributes: [
                ['id', 'categoriaId'],
                'nombre',
                'protegida'
            ]
        });

        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

self.get = async function (req, res, next) {
    try {
        const data = await categoria.findByPk(req.params.id, {
            attributes: [
                ['id', 'categoriaId'],
                'nombre',
                'protegida'
            ]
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
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errores: errors.array()
            });
        }

        const data = await categoria.create({
            nombre: req.body.nombre
        });

        await req.bitacora('categoria.crear', data.id);

        res.status(201).json(data);
    } catch (error) {
        next(error);
    }
};

self.update = async function (req, res, next) {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errores: errors.array()
            });
        }

        const data = await categoria.findByPk(req.params.id);

        if (!data) {
            return res.status(404).send();
        }

        await data.update({
            nombre: req.body.nombre
        });

        await req.bitacora('categoria.editar', data.id);

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

self.delete = async function (req, res, next) {
    try {
        const data = await categoria.findByPk(req.params.id);

        if (!data) {
            return res.status(404).send();
        }

        if (data.protegida) {
            return res.status(403).json({
                mensaje: 'No se pueden eliminar categorías protegidas.'
            });
        }

        await data.destroy();

        await req.bitacora('categoria.eliminar', req.params.id);

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

module.exports = self;