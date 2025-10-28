require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const customerRoutes = require('./routes/customer.routes.js');
const authRoutes = require('./routes/auth.routes.js');

const app = express();
const port = process.env.API_PORT || 3000;

app.use(express.json()); 
app.use(cors()); 

app.get('/', (req, res) => {
  res.send('Stok apı works. Models are set up correctly.');
});

app.use('/api/customers', customerRoutes);
app.use('/api/auth', authRoutes);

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