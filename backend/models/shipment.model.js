const {DataTypes, Model} = require('sequelize');
const sequelize = require('../db_config.js');

class Shipment extends Model {}

Shipment.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    job_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantity_shipped: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    shipped_date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    shipped_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'Shipment',
    tableName: 'shipments',
    timestamps: false,
});

module.exports = Shipment;
