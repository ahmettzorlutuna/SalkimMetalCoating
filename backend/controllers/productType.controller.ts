import { Response } from 'express';
import db from '../models';

const ProductType = db.ProductType;
const Job = db.Job;

interface AuthRequest {
  params: any;
  body: any;
  userId?: number;
  userRole?: string;
}

export const createProductType = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Product type name required" });
    }

    const newProductType = await ProductType.create({
      name: name,
      description: description,
      created_by_user_id: req.userId!
    });
    return res.status(201).json(newProductType);
  } catch (error: any) {
    return res.status(500).json({
      message: "An error occured while creating product type",
      error: error.message
    });
  }
};

export const getAllProductTypes = async (req: AuthRequest, res: Response): Promise<Response> => {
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
    return res.status(200).json(productTypes);
  } catch (error: any) {
    return res.status(500).json({
      message: 'An error occured while listing productTypes',
      error: error.message
    });
  }
};

export const updateProductType = async (req: AuthRequest, res: Response): Promise<Response> => {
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

    return res.status(200).json(productType);
  
  } catch (error: any) {
    return res.status(500).json({ message: 'Ürün tipi güncellenirken hata.', error: error.message });
  }
};

export const deleteProductType = async (req: AuthRequest, res: Response): Promise<Response> => {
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
    return res.status(204).send();
  
  } catch (error: any) {
    return res.status(500).json({ message: 'Ürün tipi silinirken hata.', error: error.message });
  }
};
