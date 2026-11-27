const fs = require('fs');
const path = require('path');
const requestIp = require('request-ip');
const ClaimTypes = require('../config/claimtypes');

const logDir = path.join(__dirname, '..', 'log');

fs.mkdirSync(logDir, { recursive: true });

const errorhandler = (err, req, res, next) => {
    const mensaje = 'Error al procesar la petición. Inténtalo nuevamente más tarde.';

    let statusCode = err.statusCode || err.statuscode || err.status || 500;

    if (err.code === 'LIMIT_FILE_SIZE') {
        statusCode = 413;
    } else if (err.name === 'MulterError') {
        statusCode = 400;
    }

    if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
        statusCode = 500;
    }

    const ip = requestIp.getClientIp(req) || 'Desconocida';

    const email = req.decodedToken?.[ClaimTypes.Name] || 'Invitado';

    const registro = JSON.stringify({
        fecha: new Date().toISOString(),
        statusCode,
        ip,
        email,
        metodo: req.method,
        ruta: req.path,
        error: err.message || mensaje
    });

    fs.appendFile(
        path.join(logDir, 'log.txt'),
        registro + '\n',
        (error) => {
            if (error) {
                console.error(error);
            }
        }
    );

    if (res.headersSent) {
        return next(err);
    }

    if (process.env.NODE_ENV === 'development') {
        return res.status(statusCode).json({
            mensaje: err.message || mensaje,
            stack: err.stack
        });
    }

    return res.status(statusCode).json({
        mensaje: statusCode >= 500
            ? mensaje
            : err.message || mensaje
    });
};

module.exports = errorhandler;