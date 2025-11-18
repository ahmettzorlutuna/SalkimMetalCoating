import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

// İş durumu tipleri
type JobStatus = 'GELDI' | 'KAPLAMADA' | 'TAMAMLANDI' | 'SEVK_EDILDI';

// Birim tipleri
type JobUnit = 'kg' | 'adet' | 'lt' | 'm';

// TypeScript Interface - Job (İş Girişi) nesnesinin şekli
// HER KAYIT = 1 ÇUVAL/PARTİ
// Her çuvalın kendine özel barkodu var (örn: JOB-20241116-00001)
interface JobAttributes {
  id: number;
  job_barcode: string;
  customer_id: number;
  coating_id: number;
  department_id: number;
  
  // Miktar bilgileri
  quantity_received: number; // Tartıdan gelen (ondalıklı: 25.450 kg)
  unit: JobUnit;
  
  // Lokasyon ve durum
  location: string;
  status: JobStatus;
  
  // Kim, ne zaman
  created_by_user_id: number;
  received_date: Date;
  
  // Kaplama tarihleri (şimdilik kullanılmıyor ama hazır)
  coating_started_at: Date | null;
  coating_completed_at: Date | null;
  
  // Notlar
  notes: string | null;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface JobCreationAttributes extends Optional<JobAttributes, 'id' | 'received_date' | 'status' | 'coating_started_at' | 'coating_completed_at' | 'notes'> {}

class Job extends Model<JobAttributes, JobCreationAttributes> implements JobAttributes {
  public id!: number;
  public job_barcode!: string;
  public customer_id!: number;
  public coating_id!: number;
  public department_id!: number;
  public quantity_received!: number;
  public unit!: JobUnit;
  public location!: string;
  public status!: JobStatus;
  public created_by_user_id!: number;
  public received_date!: Date;
  public coating_started_at!: Date | null;
  public coating_completed_at!: Date | null;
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
  unit: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'kg',
    validate: {
      isIn: [['kg', 'adet', 'lt', 'm']]
    }
  },
  location: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('GELDI', 'KAPLAMADA', 'TAMAMLANDI', 'SEVK_EDILDI'),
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
  coating_started_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  coating_completed_at: {
    type: DataTypes.DATE,
    allowNull: true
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
