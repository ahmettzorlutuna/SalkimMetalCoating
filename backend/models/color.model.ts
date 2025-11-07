import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

interface ColorAttributes {
  id: number;
  name: string;
  code: string | null;
  created_by_user_id: number;
}

interface ColorCreationAttributes extends Optional<ColorAttributes, 'id' | 'code'> {}

class Color extends Model<ColorAttributes, ColorCreationAttributes> implements ColorAttributes {
  public id!: number;
  public name!: string;
  public code!: string | null;
  public created_by_user_id!: number;
}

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

export default Color;
