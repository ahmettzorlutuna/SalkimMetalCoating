import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// TypeScript Interface - User nesnesinin şekli
interface UserAttributes {
  id: number;
  username: string;
  password_hash: string;
  role: string;
  department_id: number | null;
  full_name: string | null;
  is_active: boolean;
  created_at: Date;
}

// Oluşturulurken bazı alanlar opsiyonel
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'role' | 'department_id' | 'full_name' | 'is_active' | 'created_at'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public username!: string;
  public password_hash!: string;
  public role!: string;
  public department_id!: number | null;
  public full_name!: string | null;
  public is_active!: boolean;
  public created_at!: Date;
}

User.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'user'
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'departments',
      key: 'id'
    }
  },
  full_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',
  timestamps: false
});

export default User;
