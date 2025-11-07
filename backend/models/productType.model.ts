import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

interface ProductTypeAttributes {
  id: number;
  name: string;
  description: string | null;
  created_by_user_id: number;
}

interface ProductTypeCreationAttributes extends Optional<ProductTypeAttributes, 'id' | 'description'> {}

class ProductType extends Model<ProductTypeAttributes, ProductTypeCreationAttributes> implements ProductTypeAttributes {
  public id!: number;
  public name!: string;
  public description!: string | null;
  public created_by_user_id!: number;
}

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
  description: {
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

export default ProductType;
