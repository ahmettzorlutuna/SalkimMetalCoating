import { Response } from 'express';
import db from '../models';

const Customer = db.Customer;
const Job = db.Job;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  userId?: number;
  userRole?: string;
}

export const createCustomer = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { name, phone, address, description } = req.body;
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ 
        message: 'Müşteri ismi zorunludur.' 
      });
    }
    const newCustomer = await Customer.create({ 
      name: name,
      phone: phone as string | null | undefined,
      address: address as string | null | undefined,
      description: description as string | null | undefined,
      created_by_user_id: req.userId!
    });
    return res.status(201).json(newCustomer);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({ 
      message: 'Müşteri oluşturulurken bir hata oluştu.',
      error: err.message
    });
  }
};

export const getAllCustomers = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const customers = await Customer.findAll({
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
    return res.status(200).json(customers);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'An error occurred while listing customers',
      error: err.message
    });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const { name, phone, address, description } = req.body;

    const customer = await Customer.findByPk(id);
    if (!customer) {
      return res.status(404).json({ message: 'Müşteri bulunamadı.' });
    }
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Müşteri ismi zorunludur.' });
    }

    customer.name = name;
    customer.phone = phone as string | null;
    customer.address = address as string | null;
    customer.description = description as string | null;
    await customer.save();

    return res.status(200).json(customer);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Müşteri güncellenirken bir hata oluştu.',
      error: err.message
    });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const customer = await Customer.findByPk(id);
    if (!customer) {
      return res.status(404).json({ message: 'Müşteri bulunamadı.' });
    }
    const associatedJobs = await Job.count({ where: { customer_id: id } });
    if (associatedJobs > 0) {
      return res.status(400).json({ message: `Bu müşteri silinemez. Müşteriye ait ${associatedJobs} adet iş kaydı bulunmaktadır.` });
    }
    await customer.destroy();
    return res.status(204).send();
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Müşteri silinirken bir hata oluştu.',
      error: err.message
    });
  }
};
