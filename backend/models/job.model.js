const { DataTypes, Model } = require('sequelize');
const sequelize = require('../db_config.js');

class Job extends Model {}

Job.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    job_barcode: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    customer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    product_type_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    color_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    created_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    quantity_received: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    received_date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    location: {
        type: DataTypes.STRING,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('GELDI', 'KAPLAMADA', 'TAMAMLANDI', 'SEVK EDILDI'),
        allowNull: false,
        defaultValue: 'GELDI'
    }
}, {
    sequelize,
    modelName: 'Job',
    tableName: 'jobs',
    timestamps: false
});

module.exports = Job;
