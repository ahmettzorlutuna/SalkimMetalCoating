const sequelize = require('../db_config.js');

const Job = require('./job.model.js');
const Customer = require('./customer.model.js');
const ProductType = require('./productType.model.js');
const Shipment = require('./shipment.model.js');
const User = require('./user.model.js');
const Color = require('./color.model.js');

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

Customer.hasMany(Job, { foreignKey: 'customer_id' });
Job.belongsTo(Customer, { foreignKey: 'customer_id' });

ProductType.hasMany(Job, { foreignKey: 'product_type_id' });
Job.belongsTo(ProductType, { foreignKey: 'product_type_id' });

Color.hasMany(Job, { foreignKey: 'color_id' });
Job.belongsTo(Color, { foreignKey: 'color_id' });

Job.hasMany(Shipment, { foreignKey: 'job_id' });
Shipment.belongsTo(Job, { foreignKey: 'job_id' });

const db = {
    sequelize,
    Job,
    Customer,
    ProductType,
    Color,
    Shipment,
    User
};

module.exports = db;