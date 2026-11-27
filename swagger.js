require('dotenv').config();

const swaggerAutogen = require('swagger-autogen')();

const doc = {
    info: {
        title: 'Backend Node.js API',
        description: 'Esta es una API en Node.js',
        version: '1.0.0'
    },
    host: `127.0.0.1:${process.env.SERVER_PORT || 3000}`,
    schemes: ['http'],
    securityDefinitions: {
        bearerAuth: {
            type: 'apiKey',
            name: 'Authorization',
            in: 'header',
            description: 'Introduce Bearer seguido del token JWT'
        }
    },
    security: [
        {
            bearerAuth: []
        }
    ]
};

const outputFile = './swagger-output.json';
const routes = ['./index.js'];

swaggerAutogen(outputFile, routes, doc);