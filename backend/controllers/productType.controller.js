const db = require('../models');
const ProductType = db.ProductType;
const Job = db.Job;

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
        const productTypes = await ProductType.findAll({
            include: [
                {
                    model: db.User,
                    as: 'creator',
                    attributes: ['id', 'username']
                }
            ],
            order: [
                ['id', 'ASC']
            ]
        });
        res.status(200).json(productTypes)
    }catch(error){
        res.status(500).json({
            message: 'An error occured while listing productTypes',
            error: error.message
        });
    }
};

exports.updateProductType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const productType = await ProductType.findByPk(id);
    if (!productType) {
      return res.status(404).json({ message: 'Ürün tipi bulunamadı.' });
    }

    if (!name) {
      return res.status(400).json({ message: 'Ürün adı (name) zorunludur.' });
    }

    productType.name = name;
    productType.description = description;
    await productType.save();

    res.status(200).json(productType);
  
  } catch (error) {
    res.status(500).json({ message: 'Ürün tipi güncellenirken hata.', error: error.message });
  }
};

exports.deleteProductType = async (req, res) => {
  try {
    const { id } = req.params;
    const productType = await ProductType.findByPk(id);
    if (!productType) {
      return res.status(404).json({ message: 'Ürün tipi bulunamadı.' });
    }

    const associatedJobs = await Job.count({ where: { product_type_id: id } });
    if (associatedJobs > 0) {
      return res.status(400).json({ 
        message: `Bu ürün tipi silinemez. Bu tipe ait ${associatedJobs} adet iş kaydı bulunmaktadır.` 
      });
    }

    await productType.destroy();
    res.status(204).send();
  
  } catch (error) {
    res.status(500).json({ message: 'Ürün tipi silinirken hata.', error: error.message });
  }
};