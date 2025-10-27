const sequelize = require('../db_config.js');

const Job = require('./job.model.js');
const Customer = require('./customer.model.js');
const ProductType = require('./productType.model.js');
const Shipment = require('./shipment.model.js');

Customer.hasMany(Job, { foreignKey: 'customer_id' });
Job.belongsTo(Customer, { foreignKey: 'customer_id' });

ProductType.hasMany(Job, { foreignKey: 'product_type_id' });
Job.belongsTo(ProductType, { foreignKey: 'product_type_id' });

Job.hasMany(Shipment, { foreignKey: 'job_id' });
Shipment.belongsTo(Job, { foreignKey: 'job_id' });

const db = {
    sequelize,
    Job,
    Customer,
    ProductType,
    Shipment
};

module.exports = db;