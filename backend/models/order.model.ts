import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// Sipariş durumu tipleri
type OrderStatus = 'YENİ' | 'DEVAM_EDİYOR' | 'TAMAMLANDI' | 'SEVK_EDİLDİ';

// TypeScript Interface - Order (Sipariş) nesnesinin şekli
// Sipariş = Sadece kapsayıcı (müşteri bazlı)
// Kaplama, miktar, birim bilgileri JOB'larda tutulur
interface OrderAttributes {
  id: number;
  order_number: string; // SIP-2024-001
  order_name: string; // "ABC Firma - Ocak Teslimatı"
  customer_id: number;
  department_id: number;
  
  // Durum ve tarihler
  status: OrderStatus;
  created_by_user_id: number; // Kim açtı bu siparişi
  created_at: Date;
  completed_at: Date | null;
  shipped_at: Date | null;
  
  // Notlar
  notes: string | null;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface OrderCreationAttributes extends Optional<OrderAttributes, 'id' | 'created_at' | 'status' | 'completed_at' | 'shipped_at' | 'notes' | 'order_name'> {}

class Order extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  public id!: number;
  public order_number!: string;
  public order_name!: string;
  public customer_id!: number;
  public department_id!: number;
  public status!: OrderStatus;
  public created_by_user_id!: number;
  public created_at!: Date;
  public completed_at!: Date | null;
  public shipped_at!: Date | null;
  public notes!: string | null;
}

Order.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: 'Otomatik oluşturulan sipariş numarası: SIP-20241119-00001'
  },
  order_name: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: 'Sipariş ismi (opsiyonel): "ABC Firma - Ocak Teslimatı"'
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id'
    }
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'departments',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('YENİ', 'DEVAM_EDİYOR', 'TAMAMLANDI', 'SEVK_EDİLDİ'),
    allowNull: false,
    defaultValue: 'YENİ'
  },
  created_by_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Bu siparişi kim açtı (user_id)'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  shipped_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'Order',
  tableName: 'orders',
  timestamps: false
});

export default Order;
