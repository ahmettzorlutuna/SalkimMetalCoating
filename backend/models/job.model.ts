import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db_config';

type JobStatus = 'GELDI' | 'KAPLAMADA' | 'TAMAMLANDI' | 'SEVK EDILDI';

interface JobAttributes {
  id: number;
  job_barcode: string;
  customer_id: number;
  product_type_id: number;
  color_id: number;
  created_by_user_id: number;
  quantity_received: number;
  received_date: Date;
  location: string;
  status: JobStatus;
}

interface JobCreationAttributes extends Optional<JobAttributes, 'id' | 'received_date' | 'status'> {}

class Job extends Model<JobAttributes, JobCreationAttributes> implements JobAttributes {
  public id!: number;
  public job_barcode!: string;
  public customer_id!: number;
  public product_type_id!: number;
  public color_id!: number;
  public created_by_user_id!: number;
  public quantity_received!: number;
  public received_date!: Date;
  public location!: string;
  public status!: JobStatus;
}

Job.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  job_barcode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  product_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  color_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  created_by_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  quantity_received: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  received_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('GELDI', 'KAPLAMADA', 'TAMAMLANDI', 'SEVK EDILDI'),
    allowNull: false,
    defaultValue: 'GELDI'
  }
}, {
  sequelize,
  modelName: 'Job',
  tableName: 'jobs',
  timestamps: false
});

export default Job;
