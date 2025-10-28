const { DataTypes, Model } = require('sequelize');
const sequelize = require('../db_config.js');

class Customer extends Model {}

Customer.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    contact_info: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    created_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    sequelize,
    modelName: 'Customer',
    tableName: 'customers',
    timestamps: false,
});

module.exports = Customer;
