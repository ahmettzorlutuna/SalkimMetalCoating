import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// İş durumu tipleri
type JobStatus = 'GELDI' | 'TAMAMLANDI' | 'SEVK_EDILDI';

// Birim tipleri
type JobUnit = 'kg' | 'adet' | 'lt' | 'm';

// TypeScript Interface - Job (İş Girişi) nesnesinin şekli
// HER KAYIT = 1 ÇUVAL/PARTI
// Her çuvalın kendine özel barkodu var (örn: JOB-20241116-00001)
interface JobAttributes {
  id: number;
  job_barcode: string;
  order_id: number | null; // Hangi siparişe ait (YENİ!)
  customer_id: number;
  coating_id: number;
  department_id: number;
  
  // Miktar bilgileri
  quantity_received: number; // Tartıdan gelen (ondalıklı: 25.450 kg)
  quantity_loss: number | null; // Fire/kayıp miktarı (çıkışta tartılır)
  unit: JobUnit;
  
  // Durum
  status: JobStatus;
  
  // Kim, ne zaman
  created_by_user_id: number;
  received_date: Date;
  
  // Notlar
  notes: string | null;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface JobCreationAttributes extends Optional<JobAttributes, 'id' | 'order_id' | 'received_date' | 'status' | 'notes' | 'quantity_loss'> {}

class Job extends Model<JobAttributes, JobCreationAttributes> implements JobAttributes {
  public id!: number;
  public job_barcode!: string;
  public order_id!: number | null;
  public customer_id!: number;
  public coating_id!: number;
  public department_id!: number;
  public quantity_received!: number;
  public quantity_loss!: number | null;
  public unit!: JobUnit;
  public status!: JobStatus;
  public created_by_user_id!: number;
  public received_date!: Date;
  public notes!: string | null;
}

Job.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  job_barcode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: true, // Sipariş oluşturulmadan da job eklenebilir (geçiş dönemi için)
    references: {
      model: 'orders',
      key: 'id'
    },
    comment: 'Bu çuvalın ait olduğu sipariş'
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id'
    }
  },
  coating_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'coatings',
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
  quantity_received: {
    type: DataTypes.DECIMAL(10, 3), // Ondalıklı: 25.450 kg
    allowNull: false,
    validate: {
      min: 0.001 // Sıfırdan büyük olmalı
    }
  },
  quantity_loss: {
    type: DataTypes.DECIMAL(10, 3), // Fire/kayıp miktarı
    allowNull: true,
    defaultValue: null,
    comment: 'Çıkışta tartıldığında tespit edilen fire/kayıp miktarı'
  },
  unit: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'kg',
    validate: {
      isIn: [['kg', 'adet', 'lt', 'm']]
    }
  },
  status: {
    type: DataTypes.ENUM('GELDI', 'TAMAMLANDI', 'SEVK_EDILDI'),
    allowNull: false,
    defaultValue: 'GELDI'
  },
  created_by_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  received_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'Job',
  tableName: 'jobs',
  timestamps: false
});

export default Job;
