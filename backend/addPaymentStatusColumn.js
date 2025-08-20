// /backend/addPaymentStatusColumn.js
require('dotenv').config();
const sequelize = require('./config/database');

const addPaymentStatusColumn = async () => {
  try {
    await sequelize.authenticate();

    // Add payment_status column if it doesn't exist
    try {
      await sequelize.query(`
        ALTER TABLE bookings 
        ADD COLUMN payment_status ENUM('unpaid', 'paid', 'refunded') DEFAULT 'unpaid' NOT NULL
      `, { type: sequelize.QueryTypes.RAW });
    } catch (error) {
      if (error.original && error.original.code === 'ER_DUP_FIELDNAME') {
        return;
      }
      throw error;
    }

    await sequelize.close();
  } catch (error) {
    if (error.original && error.original.code === 'ER_DUP_FIELDNAME') {
    } else {
      console.error('Error adding payment status column:', error);
    }
    process.exit(1);
  }
};

if (require.main === module) {
  addPaymentStatusColumn();
}

module.exports = addPaymentStatusColumn;