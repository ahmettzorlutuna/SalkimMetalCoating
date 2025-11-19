import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import db from './models';

import customerRoutes from './routes/customer.routes';
import authRoutes from './routes/auth.routes';
import coatingRoutes from './routes/coating.routes'; // YENİ: coating (eski: productType + color)
import departmentRoutes from './routes/department.routes'; // YENİ: department
import jobRoutes from './routes/job.routes';
import shipmentRoutes from './routes/shipment.routes';
import dashboardRoutes from './routes/dashboard.routes';
import userRoutes from './routes/user.routes'; // YENİ: user management
import orderRoutes from './routes/order.routes'; // YENİ: order (sipariş sistemi)

const app = express();
const port = process.env.API_PORT || 3000;

app.use(express.json()); 
app.use(cors());

app.get('/', (req, res) => {
  res.send('Salkım Barkod API - Metal Kaplama Takip Sistemi');
});

app.use('/api/customers', customerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/coatings', coatingRoutes); // YENİ: /api/coatings
app.use('/api/departments', departmentRoutes); // YENİ: /api/departments
app.use('/api/orders', orderRoutes); // YENİ: /api/orders (sipariş sistemi)
app.use('/api/jobs', jobRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes); // YENİ: /api/users (admin only)

app.listen(port, async () => {
  console.log(`🚀 Server started in http://localhost:${port}`);
  
  try {
    await db.sequelize.authenticate();
    console.log('✅ DB connected successfully');
    await db.sequelize.sync();
    console.log('✅ All models were synchronized successfully.');
  } catch (error) {
    console.error('❌ An error occurred while connecting to the database', error);
  }
});
