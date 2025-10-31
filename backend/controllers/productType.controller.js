const db = require('../models');
const ProductType = db.ProductType;

exports.createProductType = async (req, res) => {
    try {
        const { name, description } = req.body;

        if(!name){
            return  res.status(400).json({ message: "Product type name required"});
        }

        const newProductType = await ProductType.create({
            name: name,
            description: description,
            created_by_user_id: req.userId
        });
        res.status(201).json(newProductType);
    } catch (error) {
        res.status(500).json({
            message: "An error occured while creating product type",
            error: error.message
        });
    }
};

exports.getAllProductTypes = async (req, res) => {
    try {
        const productTypes = await ProductType.findAll();
        res.status(200).json(productTypes);
    }catch(error){
        res.status(500).json({
            message: 'An error occured while listing productTypes',
            error: error.message
        });
    }
};