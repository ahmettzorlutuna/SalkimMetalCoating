import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

interface CustomerAttributes {
  id: number;
  name: string;
  contact_info: string | null;
  created_by_user_id: number;
}

interface CustomerCreationAttributes extends Optional<CustomerAttributes, 'id' | 'contact_info'> {}

class Customer extends Model<CustomerAttributes, CustomerCreationAttributes> implements CustomerAttributes {
  public id!: number;
  public name!: string;
  public contact_info!: string | null;
  public created_by_user_id!: number;
}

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

export default Customer;
