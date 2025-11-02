const { DataTypes, Model } = require('sequelize');
const sequelize = require('../db_config.js');

class Color extends Model {}

Color.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
    },
    code: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true,
    },
    created_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    sequelize,
    modelName: 'Color',
    tableName: 'colors',
    timestamps: false,
});

module.exports = Color;