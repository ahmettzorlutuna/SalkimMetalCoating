import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import db from './models';

import customerRoutes from './routes/customer.routes';
import authRoutes from './routes/auth.routes';
import productTypeRoutes from './routes/productType.routes';
import jobRoutes from './routes/job.routes';
import shipmentRoutes from './routes/shipment.routes';
import colorRoutes from './routes/color.routes';
import dashboardRoutes from './routes/dashboard.routes';

const app = express();
const port = process.env.API_PORT || 3000;

app.use(express.json()); 
app.use(cors());

app.get('/', (req, res) => {
  res.send('Stok api works. Models are set up correctly.');
});

app.use('/api/customers', customerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/product-types', productTypeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/colors', colorRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.listen(port, async () => {
  console.log(`Server started in http://localhost:${port}`);
  
  try {
    await db.sequelize.authenticate();
    console.log('DB connected successfully');
    await db.sequelize.sync();
    console.log('All models were synchronized successfully.');
  } catch (error) {
    console.error('An error occurred while connecting to the database', error);
  }
});
