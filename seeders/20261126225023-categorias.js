'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const categorias = [
            'Televisores',
            'Celulares y tecnologia',
            'Laptops y computo',
            'Electrodomesticos',
            'Hogar y muebles',
            'Moda',
            'Deportes',
            'Herramientas',
            'Oficina',
            'Juguetes',
            'Bebes',
            'Salud',
            'Belleza',
            'Videojuegos',
            'Supermercado'
        ];

        await queryInterface.bulkInsert('categoria',
            categorias.map((nombre, index) => ({
                id: index + 1,
                nombre: nombre,
                protegida: true,
                createdAt: new Date(),
                updatedAt: new Date()
            }))
        );
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('categoria', {
            id: {
                [Sequelize.Op.in]: Array.from(
                    { length: 15 },
                    (_, index) => index + 1
                )
            }
        });
    }
};