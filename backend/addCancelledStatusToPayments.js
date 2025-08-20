// Database migration script to add 'cancelled' status to payments table
require('dotenv').config();
const mysql = require('mysql2/promise');

async function addCancelledStatusToPayments() {
  let connection;
  
  try {
    // Create database connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'warehouse_booking_system'
    });

    console.log('Connected to database');

    // Check current ENUM values
    const [rows] = await connection.execute(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'payments' 
      AND COLUMN_NAME = 'status' 
      AND TABLE_SCHEMA = DATABASE()
    `);

    if (rows.length > 0) {
      console.log('Current status ENUM:', rows[0].COLUMN_TYPE);
      
      // Check if 'cancelled' is already included
      if (rows[0].COLUMN_TYPE.includes('cancelled')) {
        console.log('Status ENUM already includes "cancelled". No migration needed.');
        return;
      }
    }

    console.log('Adding "cancelled" to payments status ENUM...');

    // Alter the table to add 'cancelled' to the ENUM
    await connection.execute(`
      ALTER TABLE payments 
      MODIFY COLUMN status ENUM('pending', 'success', 'failed', 'cancelled') 
      NOT NULL DEFAULT 'pending'
    `);

    console.log('✅ Successfully added "cancelled" to payments status ENUM');

    // Verify the change
    const [verifyRows] = await connection.execute(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'payments' 
      AND COLUMN_NAME = 'status' 
      AND TABLE_SCHEMA = DATABASE()
    `);

    if (verifyRows.length > 0) {
      console.log('✅ Updated status ENUM:', verifyRows[0].COLUMN_TYPE);
    }

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('Database connection closed');
    }
  }
}

// Run migration
addCancelledStatusToPayments()
  .then(() => {
    console.log('✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });