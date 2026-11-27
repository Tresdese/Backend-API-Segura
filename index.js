const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(cors({
    origin: [
        'http://localhost:8080',
        'http://localhost:8081'
    ],
    methods: ['GET', 'PUT', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Set-Authorization']
}));

const swaggerUi = require('swagger-ui-express');
const swaggerFile = require('./swagger-output.json');

app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerFile));

app.use(require('./middlewares/bitacora.middleware'));

app.use('/api/categorias', require('./routes/categorias.routes'));
app.use('/api/productos', require('./routes/productos.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/roles', require('./routes/roles.routes'));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/archivos', require('./routes/archivos.routes'));
app.use('/api/bitacora', require('./routes/bitacora.routes'));

app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Recurso no encontrado'
    });
});

const errorhandler = require('./middlewares/errorhandler.middleware');

app.use(errorhandler);

app.listen(process.env.SERVER_PORT, '127.0.0.1', () => {
    console.log(`Servidor escuchando en el puerto ${process.env.SERVER_PORT}`);
});