import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

interface ShipmentAttributes {
  id: number;
  job_id: number;
  quantity_shipped: number;
  shipped_date: Date;
  shipped_by_user_id: number;
}

interface ShipmentCreationAttributes extends Optional<ShipmentAttributes, 'id' | 'shipped_date'> {}

class Shipment extends Model<ShipmentAttributes, ShipmentCreationAttributes> implements ShipmentAttributes {
  public id!: number;
  public job_id!: number;
  public quantity_shipped!: number;
  public shipped_date!: Date;
  public shipped_by_user_id!: number;
}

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

export default Shipment;
