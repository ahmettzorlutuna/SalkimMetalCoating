const jwt = require('jsonwebtoken');
const db = require('../models');

const User = db.User;

const checkToken = (req, res, next) => {

    let token = req.headers['authorization'];

    if(!token){
        return res.status(403).json({ message: "You need to login. Cannot find token."});
    }
    
    if(token.startsWith('Bearer ')){
        token = token.slice(7, token.length);
    }

    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
        if(err){
            return res.status(401).json({ message : "Invalid or expired Token."});
        }

        req.userId = decoded.id;
        req.userRole =  decoded.role;
        next();
    });
}

const isAdmin = (req, res, next) => {
    if(req.userRole === 'admin'){
        next();
        return;
    }
    res.status(403).json({ message: "Administrator privileges are required to perform this operation."});
    return;
};

module.exports = {
    checkToken,
    isAdmin
}