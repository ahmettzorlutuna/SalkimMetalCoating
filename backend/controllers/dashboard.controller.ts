import { Request, Response } from 'express';
import db from '../models';
import { Op } from 'sequelize';

const Job = db.Job;
const Shipment = db.Shipment;
const Customer = db.Customer;
const Coating = db.Coating;
const Department = db.Department;

interface DashboardQuery {
  customer_id?: string;
  coating_id?: string;
  department_id?: string;
  start_date?: string;
  end_date?: string;
}

// 📊 DASHBOARD - KPI KARTLARI
export const getDashboardStats = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { customer_id, coating_id, department_id, start_date, end_date } = req.query as DashboardQuery;
    
    // Tarih filtreleri
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Bu ayın başlangıcı
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Filtre nesnesi oluştur
    const jobFilter: Record<string, unknown> = {};
    if (customer_id) jobFilter.customer_id = parseInt(customer_id);
    if (coating_id) jobFilter.coating_id = parseInt(coating_id);
    if (department_id) jobFilter.department_id = parseInt(department_id);
    
    // Tarih aralığı filtresi
    if (start_date && end_date) {
      jobFilter.received_date = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    // 🎯 BUGÜN - KPI'lar
    const todayFilter = {
      ...jobFilter,
      received_date: { [Op.gte]: today, [Op.lt]: tomorrow }
    };

    const [
      // Bugün
      todayReceived,
      todayReceivedSum,
      todayShipped,
      
      // Bu Ay
      monthReceived,
      monthReceivedSum,
      monthShipped,
      
      // Durum Bazlı
      statusWaiting,
      statusInProgress,
      statusCompleted,
      
      // Toplam Stok
      totalStock
    ] = await Promise.all([
      // Bugün gelen iş sayısı
      Job.count({ where: todayFilter }),
      
      // Bugün gelen toplam kg
      Job.sum('quantity_received', { where: todayFilter }),
      
      // Bugün sevk edilen (shipment tablosundan)
      Shipment.sum('total_quantity', { 
        where: { 
          shipment_date: { [Op.gte]: today, [Op.lt]: tomorrow },
          ...(customer_id ? { customer_id: parseInt(customer_id) } : {})
        } 
      }),
      
      // Bu ay gelen iş sayısı
      Job.count({ 
        where: { 
          ...jobFilter,
          received_date: { [Op.gte]: startOfMonth }
        } 
      }),
      
      // Bu ay gelen toplam kg
      Job.sum('quantity_received', { 
        where: { 
          ...jobFilter,
          received_date: { [Op.gte]: startOfMonth }
        } 
      }),
      
      // Bu ay sevk edilen
      Shipment.sum('total_quantity', { 
        where: { 
          shipment_date: { [Op.gte]: startOfMonth },
          ...(customer_id ? { customer_id: parseInt(customer_id) } : {})
        } 
      }),
      
      // Durum bazlı
      Job.sum('quantity_received', { where: { ...jobFilter, status: 'GELDI' } }),
      Job.sum('quantity_received', { where: { ...jobFilter, status: 'KAPLAMADA' } }),
      Job.sum('quantity_received', { where: { ...jobFilter, status: 'TAMAMLANDI' } }),
      
      // Toplam bekleyen stok (SEVK_EDILDI hariç)
      Job.sum('quantity_received', { 
        where: { 
          ...jobFilter,
          status: { [Op.ne]: 'SEVK_EDILDI' }
        } 
      })
    ]);

    // Müşteri bazında özet (top 5)
    const customerStats = await Job.findAll({
      attributes: [
        'customer_id',
        [db.sequelize.fn('SUM', db.sequelize.col('quantity_received')), 'total_quantity'],
        [db.sequelize.fn('COUNT', db.sequelize.col('Job.id')), 'job_count']
      ],
      where: jobFilter,
      include: [{
        model: Customer,
        attributes: ['name']
      }],
      group: ['customer_id', 'Customer.id', 'Customer.name'],
      order: [[db.sequelize.literal('total_quantity'), 'DESC']],
      limit: 5,
      raw: false
    });

    return res.status(200).json({
      today: {
        jobs_count: todayReceived || 0,
        received_kg: todayReceivedSum || 0,
        shipped_kg: todayShipped || 0
      },
      month: {
        jobs_count: monthReceived || 0,
        received_kg: monthReceivedSum || 0,
        shipped_kg: monthShipped || 0
      },
      status: {
        waiting: statusWaiting || 0,
        in_progress: statusInProgress || 0,
        completed: statusCompleted || 0,
        total_stock: totalStock || 0
      },
      top_customers: customerStats
    });

  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error fetching dashboard stats:", error);
    return res.status(500).json({ 
      error: "Dashboard verileri alınırken hata oluştu.",
      message: err.message
    });
  }
};

// 📈 DETAYLI İSTATİSTİKLER
export const getDetailedStats = async (req: Request, res: Response): Promise<Response> => {
  try {
    // Kaplama bazında özet
    const coatingStats = await Job.findAll({
      attributes: [
        'coating_id',
        [db.sequelize.fn('SUM', db.sequelize.col('quantity_received')), 'total_quantity'],
        [db.sequelize.fn('COUNT', db.sequelize.col('Job.id')), 'job_count']
      ],
      include: [{
        model: Coating,
        attributes: ['name', 'unit']
      }],
      group: ['coating_id', 'Coating.id', 'Coating.name', 'Coating.unit'],
      order: [[db.sequelize.literal('total_quantity'), 'DESC']]
    });

    // Bölüm bazında özet
    const departmentStats = await Job.findAll({
      attributes: [
        'department_id',
        [db.sequelize.fn('SUM', db.sequelize.col('quantity_received')), 'total_quantity'],
        [db.sequelize.fn('COUNT', db.sequelize.col('Job.id')), 'job_count']
      ],
      include: [{
        model: Department,
        attributes: ['name']
      }],
      group: ['department_id', 'Department.id', 'Department.name'],
      order: [[db.sequelize.literal('total_quantity'), 'DESC']]
    });

    return res.status(200).json({
      by_coating: coatingStats,
      by_department: departmentStats
    });

  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error fetching detailed stats:", error);
    return res.status(500).json({ 
      error: "Detaylı istatistikler alınırken hata oluştu.",
      message: err.message
    });
  }
};
