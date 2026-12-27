const jwt = require("jsonwebtoken");

const verify_token = (req, res, next) => {
    const auth_header = req.headers.authorization;

    if(!auth_header || !auth_header.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Akses di tolak, silahkan login"
        });
    }

    const token = auth_header.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) { // <--- NAH, DI SINI TEMPATNYA
        console.log("=== JWT ERROR ===");
        console.log("Token diterima:", token);
        console.log("Error name:", error.name);
        console.log("Error message:", error.message);
        console.log("JWT_SECRET ada?:", !!process.env.JWT_SECRET);

        return res.status(401).json({
            message: "Token sudah kadarluasa",
            error: error.name,
            detail: error.message
        });
    }
};

module.exports = { verify_token };