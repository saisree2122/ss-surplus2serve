const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
    let token = req.header("Authorization");

    console.log("Received Token:", token);  // Debugging line

    if (!token) {
        return res.status(401).json({ message: "Token missing" });
    }

    // Ensure token format is "Bearer <token>"
    if (token.startsWith("Bearer ")) {
        token = token.split(" ")[1]; // Extract only the token part
    } else {
        return res.status(401).json({ message: "Invalid token format" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.error("❌ JWT Verification Error:", error);
        res.status(401).json({ message: "Invalid token" });
    }
};
