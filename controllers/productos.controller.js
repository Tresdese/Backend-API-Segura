const { producto, categoria, Sequelize } = require('../models');
const { body, validationResult } = require('express-validator');

const Op = Sequelize.Op;

const self = {};

self.productoValidator = [
    body('titulo')
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage('El título es obligatorio.')
        .isLength({ max: 255 }),

    body('descripcion')
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage('La descripción es obligatoria.'),

    body('precio')
        .isDecimal({
            force_decimal: false,
            decimal_digits: '0,2'
        })
        .bail()
        .isFloat({
            min: 0,
            max: 99999999.99
        })
        .withMessage('El precio debe ser válido y no negativo.'),

    body('archivoid')
        .optional({ values: 'null' })
        .isInt({ min: 1 })
        .withMessage('El identificador del archivo no es válido.')
];

const atributos = [
    ['id', 'productoId'],
    'titulo',
    'descripcion',
    'precio',
    'archivoid'
];

const categorias = {
    model: categoria,
    as: 'categorias',
    attributes: [
        ['id', 'categoriaId'],
        'nombre',
        'protegida'
    ],
    through: {
        attributes: []
    }
};

self.getAll = async function (req, res, next) {
    try {
        const { s } = req.query;

        const filtros = {};

        if (s !== undefined && typeof s !== 'string') {
            return res.status(400).json({
                mensaje: 'El parámetro de búsqueda no es válido.'
            });
        }

        if (s) {
            filtros.titulo = {
                [Op.like]: `%${s}%`
            };
        }

        const data = await producto.findAll({
            where: filtros,
            attributes: atributos,
            include: [categorias],
            subQuery: false
        });

        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

self.get = async function (req, res, next) {
    try {
        const data = await producto.findByPk(req.params.id, {
            attributes: atributos,
            include: [categorias]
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

        const data = await producto.create({
            titulo: req.body.titulo,
            descripcion: req.body.descripcion,
            precio: req.body.precio,
            archivoid: req.body.archivoid ?? null
        });

        await req.bitacora('producto.crear', data.id);

        res.status(201).json(data);
    } catch (error) {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(400).json({
                mensaje: 'El archivo indicado no existe.'
            });
        }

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

        const data = await producto.findByPk(req.params.id);

        if (!data) {
            return res.status(404).send();
        }

        const cambios = {
            titulo: req.body.titulo,
            descripcion: req.body.descripcion,
            precio: req.body.precio
        };

        if (req.body.archivoid !== undefined) {
            cambios.archivoid = req.body.archivoid;
        }

        await data.update(cambios);

        await req.bitacora('producto.editar', data.id);

        res.status(204).send();
    } catch (error) {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(400).json({
                mensaje: 'El archivo indicado no existe.'
            });
        }

        next(error);
    }
};

self.delete = async function (req, res, next) {
    try {
        const data = await producto.findByPk(req.params.id);

        if (!data) {
            return res.status(404).send();
        }

        await data.destroy();

        await req.bitacora('producto.eliminar', req.params.id);

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

self.asignaCategoria = async function (req, res, next) {
    try {
        const itemToAssign = await categoria.findByPk(
            req.body.categoriaid
        );

        if (!itemToAssign) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada.'
            });
        }

        const item = await producto.findByPk(req.params.id);

        if (!item) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        await item.addCategoria(itemToAssign);

        await req.bitacora(
            'productocategoria.agregar',
            `${req.params.id}:${req.body.categoriaid}`
        );

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

self.eliminaCategoria = async function (req, res, next) {
    try {
        const itemToRemove = await categoria.findByPk(
            req.params.categoriaid
        );

        if (!itemToRemove) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada.'
            });
        }

        const item = await producto.findByPk(req.params.id);

        if (!item) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado.'
            });
        }

        await item.removeCategoria(itemToRemove);

        await req.bitacora(
            'productocategoria.remover',
            `${req.params.id}:${req.params.categoriaid}`
        );

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

module.exports = self;