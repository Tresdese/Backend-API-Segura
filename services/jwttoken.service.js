require('dotenv').config();

const jwt = require('jsonwebtoken');
const ClaimTypes = require('../config/claimtypes');

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
    throw new Error('JWT_SECRET no está configurado.');
}

const GeneraToken = (email, nombre, rol) => {
    return jwt.sign({
        [ClaimTypes.Name]: email,
        [ClaimTypes.GivenName]: nombre,
        [ClaimTypes.Role]: rol
    }, jwtSecret, {
        algorithm: 'HS256',
        issuer: 'ServidorFeiJWT',
        audience: 'ClientesFeiJWT',
        expiresIn: '20m'
    });
};

const ObtenerToken = (req) => {
    const authHeader = req.header('Authorization') || '';
    const coincidencia = authHeader.match(/^Bearer\s+(\S+)$/i);

    return coincidencia ? coincidencia[1] : null;
};

const VerificaToken = (token) => {
    return jwt.verify(token, jwtSecret, {
        algorithms: ['HS256'],
        issuer: 'ServidorFeiJWT',
        audience: 'ClientesFeiJWT'
    });
};

const TiempoRestanteToken = (req) => {
    try {
        const token = ObtenerToken(req);

        if (!token) {
            return null;
        }

        const decodedToken = VerificaToken(token);

        const tiempo = Math.max(
            0,
            decodedToken.exp - Math.floor(Date.now() / 1000)
        );

        const minutos = Math.floor(tiempo / 60);
        const segundos = tiempo % 60;

        return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;

    } catch (error) {
        return null;
    }
};

module.exports = {
    GeneraToken,
    ObtenerToken,
    VerificaToken,
    TiempoRestanteToken
};