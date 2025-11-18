import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// Birim tipleri
type ShipmentUnit = 'kg' | 'adet' | 'lt' | 'm';

// YENİ ŞEMA: Bir sevkiyat birden fazla job içerebilir
interface ShipmentAttributes {
  id: number;
  shipment_barcode: string;
  customer_id: number;
  shipment_date: Date;
  total_quantity: number;
  unit: ShipmentUnit;
  job_ids: number[]; // PostgreSQL array - birden fazla job
  created_by_user_id: number;
  notes: string | null;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ShipmentCreationAttributes extends Optional<ShipmentAttributes, 'id' | 'shipment_date' | 'notes'> {}

class Shipment extends Model<ShipmentAttributes, ShipmentCreationAttributes> implements ShipmentAttributes {
  public id!: number;
  public shipment_barcode!: string;
  public customer_id!: number;
  public shipment_date!: Date;
  public total_quantity!: number;
  public unit!: ShipmentUnit;
  public job_ids!: number[];
  public created_by_user_id!: number;
  public notes!: string | null;
}

Shipment.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  shipment_barcode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id'
    }
  },
  shipment_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  total_quantity: {
    type: DataTypes.DECIMAL(10, 3),
    allowNull: false,
    validate: {
      min: 0.001
    }
  },
  unit: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'kg',
    validate: {
      isIn: [['kg', 'adet', 'lt', 'm']]
    }
  },
  job_ids: {
    type: DataTypes.ARRAY(DataTypes.INTEGER),
    allowNull: false
  },
  created_by_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'Shipment',
  tableName: 'shipments',
  timestamps: false,
});

export default Shipment;
