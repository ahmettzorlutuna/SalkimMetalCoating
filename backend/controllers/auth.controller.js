const db = require('../models');
const bycrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = db.User;

exports.register = async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        if(!username || !password) {
            return res.status(400).json({ message: "Kullanici adi ve parola zorunludur !"})
        }

        const passwordHash  =   await bycrypt.hash(password, 10);

        const newUser = await User.create({
            username: username,
            password_hash: passwordHash,
            role: role || 'user'
        });

        res.status(201).json({
            id: newUser.id,
            username: newUser.username,
            role: newUser.role
        });
    }catch(error){
        res.status(500).json({
            message: "Kullanici kaydedilirken bir hata olustu.",
            error: error.message
        });
    }
};

exports.login = async (req,res) => {
    try{
        const { username, password } = req.body;

        const user = await User.findOne({ where: { username: username}});

        if(!user){
            return res.status(404).json({ message: "Kullanici bulunamadi."});
        }

        const isPasswordValid = await bycrypt.compare(password, user.password_hash);

        if(!isPasswordValid){
            return res.status(401).json({ message: "Girdiğiniz şifre geçersiz."});
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET_KEY,
            {
                expiresIn: '24h'
            }
        );

        res.status(200).json({
            message: "Giris basarili",
            user:{
                id: user.id,
                username: user.username,
                role: user.role
            },
            token: token
        });
    }catch(error){
        res.status(500).json({
            message: "Giris yapilirken bir hata olustu",
            error: error.message
        });
    }
};