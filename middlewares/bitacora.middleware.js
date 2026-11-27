const requestIp = require('request-ip');
const ClaimTypes = require('../config/claimtypes');
const { bitacora } = require('../models');

const bitacoralogger = (req, res, next) => {
    const ip = requestIp.getClientIp(req) || 'Desconocida';

    req.bitacora = async (accion, id) => {
        const email = req.decodedToken?.[ClaimTypes.Name] || 'Invitado';

        try {
            await bitacora.create({
                accion: accion,
                elementoid: id == null ? null : String(id),
                ip: ip,
                usuario: email,
                fecha: new Date()
            });

        } catch (error) {
            console.error(
                'Error al registrar la bitácora:',
                error.message
            );
        }
    };

    next();
};

module.exports = bitacoralogger;