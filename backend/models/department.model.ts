import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// TypeScript Interface - Departman nesnesinin şekli
interface DepartmentAttributes {
  id: number;
  name: string;
  description: string | null;
  created_at: Date;
}

// Oluşturulurken id ve created_at otomatik gelir
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface DepartmentCreationAttributes extends Optional<DepartmentAttributes, 'id' | 'created_at' | 'description'> {}

// Model class'ı - Sequelize ile veritabanı işlemleri
class Department extends Model<DepartmentAttributes, DepartmentCreationAttributes> implements DepartmentAttributes {
  public id!: number;
  public name!: string;
  public description!: string | null;
  public created_at!: Date;

  // Readonly olarak işaretlenmiş timestamp'ler
  public readonly createdAt!: Date;
}

// Veritabanı alanlarını tanımla
Department.init({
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
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
}, {
  sequelize,
  modelName: 'Department',
  tableName: 'departments',
  timestamps: false, // created_at'i manuel yönetiyoruz
});

export default Department;
