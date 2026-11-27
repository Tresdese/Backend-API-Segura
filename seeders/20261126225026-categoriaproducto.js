'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const relaciones = Array.from(
            { length: 15 },
            (_, index) => ({
                productoid: index + 1,
                categoriaid: index + 1,
                createdAt: new Date(),
                updatedAt: new Date()
            })
        );

        await queryInterface.bulkInsert(
            'categoriaproducto',
            relaciones
        );
    },

    async down(queryInterface, Sequelize) {
        const relaciones = Array.from(
            { length: 15 },
            (_, index) => ({
                productoid: index + 1,
                categoriaid: index + 1
            })
        );

        await queryInterface.bulkDelete('categoriaproducto', {
            [Sequelize.Op.or]: relaciones
        });
    }
};