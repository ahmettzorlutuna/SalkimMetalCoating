import { Sequelize } from 'sequelize';
import sequelize from '../db_config';
import Job from './job.model';
import Customer from './customer.model';
import Department from './department.model';
import Coating from './coating.model';
import Shipment from './shipment.model';
import User from './user.model';
import Order from './order.model';

// ============================================
// MODEL İLİŞKİLERİ (ASSOCIATIONS)
// ============================================

// User -> Department ilişkisi
User.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });
Department.hasMany(User, { foreignKey: 'department_id' });

// User associations
User.hasMany(Job, { foreignKey: 'created_by_user_id' });
User.hasMany(Coating, { foreignKey: 'created_by_user_id' });
User.hasMany(Customer, { foreignKey: 'created_by_user_id' });
User.hasMany(Shipment, { foreignKey: 'created_by_user_id' });
User.hasMany(Order, { foreignKey: 'created_by_user_id' });

// Customer associations
Customer.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Customer.hasMany(Job, { foreignKey: 'customer_id' });
Customer.hasMany(Shipment, { foreignKey: 'customer_id' });
Customer.hasMany(Order, { foreignKey: 'customer_id' });

// Coating associations (ESKİ: ProductType + Color, YENİ: Coating)
Coating.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Coating.hasMany(Job, { foreignKey: 'coating_id' });
// Coating.hasMany(Order, { foreignKey: 'coating_id' }); // REMOVED

// Department associations
Department.hasMany(Job, { foreignKey: 'department_id' });
Department.hasMany(Order, { foreignKey: 'department_id' });

// Order associations (YENİ!)
Order.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Order.belongsTo(Customer, { foreignKey: 'customer_id' });
// Order.belongsTo(Coating, { foreignKey: 'coating_id' }); // REMOVED: Order does not have coating_id
Order.belongsTo(Department, { foreignKey: 'department_id' });
Order.hasMany(Job, { foreignKey: 'order_id', as: 'jobs' }); // Bir sipariş birden fazla çuval içerir

// Job associations
Job.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Job.belongsTo(Customer, { foreignKey: 'customer_id' });
Job.belongsTo(Coating, { foreignKey: 'coating_id' }); // ESKİ: product_type_id + color_id
Job.belongsTo(Department, { foreignKey: 'department_id' });
Job.belongsTo(Order, { foreignKey: 'order_id' }); // Çuval hangi siparişe ait

// Shipment associations
Shipment.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Shipment.belongsTo(Customer, { foreignKey: 'customer_id' });

interface DB {
  sequelize: Sequelize;
  Job: typeof Job;
  Customer: typeof Customer;
  Department: typeof Department;
  Coating: typeof Coating;
  Shipment: typeof Shipment;
  User: typeof User;
  Order: typeof Order;
}

const db: DB = {
  sequelize,
  Job,
  Customer,
  Department,
  Coating,
  Shipment,
  User,
  Order
};

export default db;
