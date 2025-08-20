// /backend/addGuestColumns.js
require('dotenv').config();
const sequelize = require('./config/database');

const addGuestColumns = async () => {
  try {
    await sequelize.authenticate();

    // Add guest columns
    const columns = [
      { name: 'guest_name', definition: 'VARCHAR(255) NULL' },
      { name: 'guest_email', definition: 'VARCHAR(255) NULL' },
      { name: 'guest_phone', definition: 'VARCHAR(20) NULL' }
    ];

    for (let column of columns) {
      try {
        await sequelize.query(`
          ALTER TABLE bookings 
          ADD COLUMN ${column.name} ${column.definition}
        `, { type: sequelize.QueryTypes.RAW });
      } catch (error) {
        if (error.original && error.original.code === 'ER_DUP_FIELDNAME') {
        } else {
          throw error;
        }
      }
    }

    await sequelize.close();
  } catch (error) {
    console.error('Error adding guest columns:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  addGuestColumns();
}

module.exports = addGuestColumns;