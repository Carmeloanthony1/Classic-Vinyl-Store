const jwt = require("jsonwebtoken");

const verify_token = (req, res, next) => {
    const auth_header = req.headers.authorization;

    if(!auth_header || !auth_header.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Akses ditolak, silahkan login"
        });
    }

    const token = auth_header.split(" ")[1];

    if (!token || token === "null" || token === "undefined") {
        return res.status(401).json({
            message: "Token tidak valid, silahkan login"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        const isExpired = error.name === "TokenExpiredError";

        console.warn(`[JWT Error] ${error.name}: ${error.message}`);

        return res.status(401).json({
            message: isExpired
                ? "Token sudah kadaluarsa"
                : "Token tidak valid, silahkan login",
            error: error.name
        });
    }
};

module.exports = { verify_token };