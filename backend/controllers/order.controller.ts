import { Request, Response } from 'express';
import Order from '../models/order.model';
import Job from '../models/job.model';
import Customer from '../models/customer.model';
import Coating from '../models/coating.model';
import Department from '../models/department.model';
import User from '../models/user.model';

import { Op } from 'sequelize';

// Sipariş numarası oluştur: SIP-20241119-00001
const generateOrderNumber = async (): Promise<string> => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ''); // 20241119

  // Bugün oluşturulan sipariş sayısını bul
  const todayStart = new Date(today.setHours(0, 0, 0, 0));
  const todayEnd = new Date(today.setHours(23, 59, 59, 999));

  const count = await Order.count({
    where: {
      created_at: {
        [Op.gte]: todayStart,
        [Op.lte]: todayEnd
      }
    }
  });

  const sequence = String(count + 1).padStart(5, '0');
  return `SIP-${dateStr}-${sequence}`;
};

// CREATE: Yeni sipariş oluştur
export const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      customer_id,
      department_id, // Opsiyonel - verilmezse kullanıcının department'ı kullanılır
      order_name,
      notes
    } = req.body;

    // Kullanıcı bilgisi (auth middleware'den gelecek)
    const userId = (req as Request & { user?: { id: number } }).user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Kullanıcı bilgisi bulunamadı' });
      return;
    }

    // Kullanıcının bilgilerini al (department_id için)
    const user = await User.findByPk(userId);
    if (!user) {
      res.status(401).json({ message: 'Kullanıcı bulunamadı' });
      return;
    }

    // Department_id verilmemişse kullanıcının department'ını kullan
    const finalDepartmentId = department_id || user.department_id;

    if (!finalDepartmentId) {
      res.status(400).json({ message: 'Bölüm bilgisi bulunamadı' });
      return;
    }

    // Sipariş numarası oluştur
    const order_number = await generateOrderNumber();

    // Eğer order_name verilmemişse, müşteri adı + tarih ile oluştur
    let finalOrderName = order_name;
    if (!finalOrderName) {
      const customer = await Customer.findByPk(customer_id);
      const today = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
      finalOrderName = `${customer?.name || 'Müşteri'} - ${today}`;
    }

    const newOrder = await Order.create({
      order_number,
      order_name: finalOrderName,
      customer_id,
      department_id: finalDepartmentId,
      created_by_user_id: userId,
      notes: notes || null,
      status: 'YENİ'
    });

    // İlişkili verileri dahil ederek tekrar getir
    const orderWithDetails = await Order.findByPk(newOrder.id, {
      include: [
        { model: Customer, attributes: ['id', 'name'] },
        { model: Department, attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'username'] }
      ]
    });

    res.status(201).json(orderWithDetails);
  } catch (error) {
    console.error('Create order error details:', JSON.stringify(error, null, 2));
    res.status(500).json({ message: 'Sipariş oluşturulurken hata oluştu', error: (error as any).message });
  }
};

// GET ALL: Tüm siparişleri listele
export const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const { startDate, endDate, status, customerId, search } = req.query as any;

    const whereClause: any = {};

    // Date Filter
    if (startDate && endDate) {
      whereClause.created_at = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.created_at = { [Op.gte]: new Date(startDate) };
    }

    // Status Filter
    if (status) {
      whereClause.status = status;
    }

    // Customer Filter
    if (customerId) {
      whereClause.customer_id = customerId;
    }

    // Search (Order Name or Number)
    if (search) {
      whereClause[Op.or] = [
        { order_number: { [Op.iLike]: `%${search}%` } },
        { order_name: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const orders = await Order.findAll({
      where: whereClause,
      include: [
        { model: Customer, attributes: ['id', 'name'] },
        { model: Department, attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'username'] },
        {
          model: Job,
          as: 'jobs',
          attributes: ['id', 'job_barcode', 'coating_id', 'quantity_received', 'unit', 'status'],
          include: [
            { model: Coating, attributes: ['id', 'name'] }
          ],
          required: false // LEFT JOIN
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Siparişler getirilirken hata oluştu', error });
  }
};

// GET BY ID: Sipariş detayı + çuvallar
export const getOrderById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id, {
      include: [
        { model: Customer, attributes: ['id', 'name'] },
        { model: Department, attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'username'] },
        {
          model: Job,
          as: 'jobs',
          attributes: [
            'id',
            'job_barcode',
            'coating_id',
            'quantity_received',
            'quantity_loss',
            'unit',
            'status',
            'received_date',
            'notes'
          ],
          include: [
            { model: User, as: 'creator', attributes: ['id', 'username'] },
            { model: Coating, attributes: ['id', 'name'] }
          ]
        }
      ]
    });

    if (!order) {
      res.status(404).json({ message: 'Sipariş bulunamadı' });
      return;
    }

    res.json(order);
  } catch (error) {
    console.error('Get order by id error:', error);
    res.status(500).json({ message: 'Sipariş getirilirken hata oluştu', error });
  }
};

// UPDATE: Sipariş güncelle
export const updateOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { order_name, status, notes } = req.body;

    const order = await Order.findByPk(id);
    if (!order) {
      res.status(404).json({ message: 'Sipariş bulunamadı' });
      return;
    }

    // Güncelleme
    if (order_name !== undefined) order.order_name = order_name;
    if (status) order.status = status;
    if (notes !== undefined) order.notes = notes;

    // Durum değişikliklerinde tarihleri güncelle
    if (status === 'TAMAMLANDI' && !order.completed_at) {
      order.completed_at = new Date();
    }
    if (status === 'SEVK_EDİLDİ' && !order.shipped_at) {
      order.shipped_at = new Date();
    }

    await order.save();

    // Güncel veriyi döndür
    const updatedOrder = await Order.findByPk(id, {
      include: [
        { model: Customer, attributes: ['id', 'name'] },
        { model: Department, attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'username'] }
      ]
    });

    res.json(updatedOrder);
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ message: 'Sipariş güncellenirken hata oluştu', error });
  }
};

// DELETE: Sipariş sil
export const deleteOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id);
    if (!order) {
      res.status(404).json({ message: 'Sipariş bulunamadı' });
      return;
    }

    // Siparişe ait çuval var mı kontrol et
    const jobCount = await Job.count({ where: { order_id: id } });
    if (jobCount > 0) {
      res.status(400).json({
        message: `Bu siparişe ait ${jobCount} çuval bulunmaktadır. Önce çuvalları silin.`
      });
      return;
    }

    await order.destroy();
    res.json({ message: 'Sipariş silindi' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ message: 'Sipariş silinirken hata oluştu', error });
  }
};

// Sipariş durumunu güncelle (çuval ekleme/tamamlama sonrası)
export const updateOrderStatus = async (orderId: number): Promise<void> => {
  try {
    const jobs = await Job.findAll({
      where: { order_id: orderId }
    });

    const order = await Order.findByPk(orderId);
    if (!order) return;

    // Eğer hiç job yoksa veya tüm job'lar sadece 'GELDI' durumundaysa -> YENİ
    if (jobs.length === 0 || jobs.every(job => job.status === 'GELDI')) {
      order.status = 'YENİ';
    }
    // Tüm job'lar tamamlandıysa veya sevk edildiyse -> TAMAMLANDI
    else if (jobs.every(job => job.status === 'TAMAMLANDI' || job.status === 'SEVK_EDILDI')) {
      order.status = 'TAMAMLANDI';
      if (!order.completed_at) {
        order.completed_at = new Date();
      }
    }
    // Karışık durumdaysa (bazıları tamamlandı, bazıları geldi vs.) -> DEVAM EDİYOR
    else {
      order.status = 'DEVAM_EDİYOR';
    }

    await order.save();
  } catch (error) {
    console.error('Update order status error:', error);
  }
};
