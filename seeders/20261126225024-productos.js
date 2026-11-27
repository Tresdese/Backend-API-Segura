'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        const productos = [
            ['Smart TV Samsung', 'Televisor inteligente de 55 pulgadas', 8999.00],
            ['Samsung Galaxy', 'Telefono inteligente Android', 12999.00],
            ['Laptop ASUS', 'Computadora portatil con procesador Ryzen 5', 11999.00],
            ['Refrigerador LG', 'Refrigerador de doble puerta', 10999.00],
            ['Silla de oficina', 'Silla ergonomica ajustable', 2499.00],
            ['Playera deportiva', 'Playera de algodon', 299.00],
            ['Bicicleta de montaña', 'Bicicleta rodada 29', 5999.00],
            ['Taladro electrico', 'Taladro de velocidad variable', 1499.00],
            ['Impresora HP', 'Impresora multifuncional', 3499.00],
            ['Juego de construccion', 'Juego de bloques de construccion', 899.00],
            ['Carriola', 'Carriola plegable para bebe', 2999.00],
            ['Termometro digital', 'Termometro de uso domestico', 199.00],
            ['Perfume', 'Fragancia de 100 mililitros', 999.00],
            ['Control Xbox', 'Control inalambrico para videojuegos', 1299.00],
            ['Cafe molido', 'Cafe de 500 gramos', 189.00]
        ];

        await queryInterface.bulkInsert('producto',
            productos.map(([titulo, descripcion, precio], index) => ({
                id: index + 1,
                titulo: titulo,
                descripcion: descripcion,
                precio: precio,
                archivoid: null,
                createdAt: new Date(),
                updatedAt: new Date()
            }))
        );
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('producto', {
            id: {
                [Sequelize.Op.in]: Array.from(
                    { length: 15 },
                    (_, index) => index + 1
                )
            }
        });
    }
};