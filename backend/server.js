require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const customerRoutes = require('./routes/customer.routes.js');
const authRoutes = require('./routes/auth.routes.js');
const productTypeRoutes = require('./routes/productType.routes.js');
const jobRoutes = require('./routes/job.routes.js');
const shipmentRoutes = require('./routes/shipment.routes.js');
const colorRoutes = require('./routes/color.routes.js');
const dashboardRoutes = require('./routes/dashboard.routes.js');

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