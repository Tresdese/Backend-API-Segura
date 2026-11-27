const ClaimTypes = require('../config/claimtypes');

const {
    GeneraToken,
    ObtenerToken,
    VerificaToken
} = require('../services/jwttoken.service');

const Authorize = (rol) => {
    const rolesPermitidos = rol
        .split(',')
        .map(item => item.trim());

    return (req, res, next) => {
        const token = ObtenerToken(req);

        if (!token) {
            return res.status(401).json({
                mensaje: 'Token de autenticación requerido.'
            });
        }

        let decodedToken;

        try {
            decodedToken = VerificaToken(token);
        } catch (error) {
            return res.status(401).json({
                mensaje: 'Token no válido o expirado.'
            });
        }

        if (
            typeof decodedToken[ClaimTypes.Name] !== 'string' ||
            typeof decodedToken[ClaimTypes.GivenName] !== 'string' ||
            typeof decodedToken[ClaimTypes.Role] !== 'string' ||
            !Number.isFinite(decodedToken.exp)
        ) {
            return res.status(401).json({
                mensaje: 'Token no válido.'
            });
        }

        if (!rolesPermitidos.includes(decodedToken[ClaimTypes.Role])) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta operación.'
            });
        }

        req.decodedToken = decodedToken;

        const segundosRestantes =
            decodedToken.exp - Math.floor(Date.now() / 1000);

        if (segundosRestantes > 0 && segundosRestantes < 300) {
            const nuevoToken = GeneraToken(
                decodedToken[ClaimTypes.Name],
                decodedToken[ClaimTypes.GivenName],
                decodedToken[ClaimTypes.Role]
            );

            res.header('Set-Authorization', nuevoToken);
        }

        next();
    };
};

module.exports = Authorize;