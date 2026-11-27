'use strict';

const bcrypt = require('bcrypt');
const crypto = require('crypto');

const administradorId = 'a1111111-1111-4111-8111-111111111111';
const usuarioId = 'b2222222-2222-4222-8222-222222222222';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.bulkInsert('rol', [
                {
                    id: administradorId,
                    nombre: 'Administrador',
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    id: usuarioId,
                    nombre: 'Usuario',
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ], { transaction });

            await queryInterface.bulkInsert('usuario', [
                {
                    id: crypto.randomUUID(),
                    email: 'admin@example.com',
                    passwordhash: await bcrypt.hash('AdminPrueba123!', 10),
                    nombre: 'Administrador',
                    protegido: true,
                    rolid: administradorId,
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                {
                    id: crypto.randomUUID(),
                    email: 'usuario@example.com',
                    passwordhash: await bcrypt.hash('UsuarioPrueba123!', 10),
                    nombre: 'Usuario de prueba',
                    protegido: true,
                    rolid: usuarioId,
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ], { transaction });
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.bulkDelete('usuario', {
                email: {
                    [Sequelize.Op.in]: [
                        'admin@example.com',
                        'usuario@example.com'
                    ]
                }
            }, { transaction });

            await queryInterface.bulkDelete('rol', {
                id: {
                    [Sequelize.Op.in]: [
                        administradorId,
                        usuarioId
                    ]
                }
            }, { transaction });
        });
    }
};