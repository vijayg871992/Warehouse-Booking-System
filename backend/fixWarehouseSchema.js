// /backend/fixWarehouseSchema.js
require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('./config/database');

const fixWarehouseSchema = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to database successfully');

    // Add features column if it doesn't exist
    await sequelize.query(`
      ALTER TABLE warehouses 
      ADD COLUMN IF NOT EXISTS features JSON DEFAULT NULL;
    `);
    console.log('Features column added successfully');

    // Convert images column from LONGTEXT to JSON
    // First, let's check current data
    const [warehouses] = await sequelize.query(`
      SELECT id, name, images FROM warehouses LIMIT 5;
    `);
    
    console.log('Current warehouse data sample:', warehouses);

    // Create a backup table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS warehouses_backup AS SELECT * FROM warehouses;
    `);
    console.log('Backup table created');

    // Convert images column to JSON type
    await sequelize.query(`
      ALTER TABLE warehouses 
      MODIFY COLUMN images JSON DEFAULT NULL;
    `);
    console.log('Images column converted to JSON type');

    console.log('Schema migration completed successfully!');
    
    await sequelize.close();
  } catch (error) {
    console.error('Error fixing warehouse schema:', error);
    process.exit(1);
  }
};

// Run the schema fix if this file is executed directly
if (require.main === module) {
  fixWarehouseSchema();
}

module.exports = fixWarehouseSchema;