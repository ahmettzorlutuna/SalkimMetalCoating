import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// TypeScript Interface - Müşteri nesnesinin şekli
interface CustomerAttributes {
  id: number;
  name: string;
  phone: string | null;
  address: string | null;
  description: string | null;
  created_by_user_id: number;
  created_at: Date;
  updated_at: Date;
}

// Oluşturulurken bazı alanlar opsiyonel
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface CustomerCreationAttributes extends Optional<CustomerAttributes, 'id' | 'phone' | 'address' | 'description' | 'created_at' | 'updated_at'> {}

class Customer extends Model<CustomerAttributes, CustomerCreationAttributes> implements CustomerAttributes {
  public id!: number;
  public name!: string;
  public phone!: string | null;
  public address!: string | null;
  public description!: string | null;
  public created_by_user_id!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

Customer.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    unique: true,
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  created_by_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  sequelize,
  modelName: 'Customer',
  tableName: 'customers',
  timestamps: false, // Manuel yönetiyoruz
});

export default Customer;
