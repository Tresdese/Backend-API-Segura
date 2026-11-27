const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const uploadDir = path.join(__dirname, '..', 'uploads');

fs.mkdirSync(uploadDir, { recursive: true });

const imageFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        file.mimetype === 'image/jpeg' &&
        extension === '.jpg'
    ) {
        return cb(null, true);
    }

    const error = new Error(
        'Solo se permiten imágenes con extensión JPG.'
    );

    error.statusCode = 400;

    return cb(error, false);
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const nombre = `${crypto.randomUUID()}.jpg`;

        cb(null, nombre);
    }
});

const uploadFile = multer({
    storage: storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

module.exports = uploadFile;