const { DataTypes, Model } = require('sequelize');
const sequelize = require('../db_config.js');

class ProductType extends Model {}

ProductType.init({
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
    descrpiption: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    created_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    sequelize,
    modelName: 'ProductType',
    tableName: 'product_types',
    timestamps: false,
});

module.exports = ProductType;