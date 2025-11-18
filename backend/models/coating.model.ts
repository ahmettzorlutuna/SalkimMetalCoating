import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// Birim tipleri (TypeScript Union Type)
type CoatingUnit = 'kg' | 'adet' | 'lt' | 'm';

// TypeScript Interface - Kaplama nesnesinin şekli
// ESKİ SİSTEM: ProductType + Color ayrıydı
// YENİ SİSTEM: Coating tek tablo (örn: "Bakır Kalay")
interface CoatingAttributes {
  id: number;
  name: string;
  unit: CoatingUnit;
  unit_price: number;
  description: string | null;
  created_by_user_id: number;
  created_at: Date;
  updated_at: Date;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface CoatingCreationAttributes extends Optional<CoatingAttributes, 'id' | 'unit_price' | 'description' | 'created_at' | 'updated_at'> {}

class Coating extends Model<CoatingAttributes, CoatingCreationAttributes> implements CoatingAttributes {
  public id!: number;
  public name!: string;
  public unit!: CoatingUnit;
  public unit_price!: number;
  public description!: string | null;
  public created_by_user_id!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

Coating.init({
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
  unit: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'kg',
    validate: {
      isIn: [['kg', 'adet', 'lt', 'm']] // Sadece bu değerler kabul edilir
    }
  },
  unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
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
  modelName: 'Coating',
  tableName: 'coatings',
  timestamps: false,
});

export default Coating;
