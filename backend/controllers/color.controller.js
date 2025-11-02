const db = require('../models');
const Color = db.Color;

exports.createColor = async (req, res) => {
    try {
        const { name, code } = req.body;
        if(!name || !code){
            return res.status(400).json({ 
                message: 'Renk seçeneği zorunludur.' 
            });
        }
        const newColor = await Color.create({
            name: name,
            code: code,
            created_by_user_id: req.userId
        });
        res.status(201).json(newColor);
    } catch (error) {
        res.status(500).json({ 
            message: 'Renk seçeneği oluşturulurken bir hata oluştu.',
            error: error.message
        });
    }
}

exports.getAllColors = async (req, res) => {
    try {
        const colors = await Color.findAll();
        res.status(200).json(colors);
    } catch (error) {
        res.status(500).json({
            message: 'Renk seçenekleri listelenirken bir hata oluştu.',
            error: error.message
        });
    }
};