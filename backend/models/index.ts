import { Sequelize } from 'sequelize';
import sequelize from '../db_config';
import Job from './job.model';
import Customer from './customer.model';
import ProductType from './productType.model';
import Shipment from './shipment.model';
import User from './user.model';
import Color from './color.model';

// User associations
User.hasMany(Job, { foreignKey: 'created_by_user_id' });
User.hasMany(ProductType, { foreignKey: 'created_by_user_id' });
User.hasMany(Customer, { foreignKey: 'created_by_user_id' });
User.hasMany(Shipment, { foreignKey: 'shipped_by_user_id' });
User.hasMany(Color, { foreignKey: 'created_by_user_id' });

Customer.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
ProductType.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Job.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });
Shipment.belongsTo(User, { as: 'shipper', foreignKey: 'shipped_by_user_id' });
Color.belongsTo(User, { as: 'creator', foreignKey: 'created_by_user_id' });

// Customer associations
Customer.hasMany(Job, { foreignKey: 'customer_id' });
Job.belongsTo(Customer, { foreignKey: 'customer_id' });

// ProductType associations
ProductType.hasMany(Job, { foreignKey: 'product_type_id' });
Job.belongsTo(ProductType, { foreignKey: 'product_type_id' });

// Color associations
Color.hasMany(Job, { foreignKey: 'color_id' });
Job.belongsTo(Color, { foreignKey: 'color_id' });

// Job-Shipment associations
Job.hasMany(Shipment, { foreignKey: 'job_id' });
Shipment.belongsTo(Job, { foreignKey: 'job_id' });

interface DB {
  sequelize: Sequelize;
  Job: typeof Job;
  Customer: typeof Customer;
  ProductType: typeof ProductType;
  Color: typeof Color;
  Shipment: typeof Shipment;
  User: typeof User;
}

const db: DB = {
  sequelize,
  Job,
  Customer,
  ProductType,
  Color,
  Shipment,
  User
};

export default db;
