// /backend/controllers/warehouseController.js
const Warehouse = require('../models/Warehouse');
const User = require('../models/User');
const { Op } = require('sequelize');
const path = require('path');

const getWarehouses = async (req, res) => {
  try {
    const { search, location, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
    
    const whereClause = { status: 'active' };
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (location) {
      whereClause.location = { [Op.like]: `%${location}%` };
    }
    
    if (minPrice || maxPrice) {
      whereClause.price_per_day = {};
      if (minPrice) whereClause.price_per_day[Op.gte] = minPrice;
      if (maxPrice) whereClause.price_per_day[Op.lte] = maxPrice;
    }

    const offset = (page - 1) * limit;
    
    const { count, rows: warehouses } = await Warehouse.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      warehouses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getUserWarehouses = async (req, res) => {
  try {
    const { search, location, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
    
    // Admin can see all warehouses
    const whereClause = { 
      status: 'active'
    };
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (location) {
      whereClause.location = { [Op.like]: `%${location}%` };
    }
    
    if (minPrice || maxPrice) {
      whereClause.price_per_day = {};
      if (minPrice) whereClause.price_per_day[Op.gte] = minPrice;
      if (maxPrice) whereClause.price_per_day[Op.lte] = maxPrice;
    }

    const offset = (page - 1) * limit;
    
    const { count, rows: warehouses } = await Warehouse.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      warehouses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getWarehouseById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const warehouse = await Warehouse.findOne({
      where: { id, status: 'active' },
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    res.json({
      success: true,
      warehouse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const createWarehouse = async (req, res) => {
  try {
    console.log('🏗️ Creating warehouse with data:', {
      body: req.body,
      files: req.files ? req.files.length : 0,
      user: { id: req.user?.id, role: req.user?.role, email: req.user?.email }
    });

    const { name, location, address, price_per_day, capacity, description } = req.body;
    
    // Validate required fields (address is optional for now)
    if (!name?.trim() || !location?.trim() || !price_per_day || !capacity) {
      console.log('❌ Missing required fields:', { name, location, price_per_day, capacity });
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, location, price_per_day, capacity'
      });
    }
    
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `/uploads/${file.filename}`);
      console.log('📷 Images processed:', images);
    }

    const warehouseData = {
      name,
      location,
      address,
      price_per_day: parseFloat(price_per_day),
      capacity: parseInt(capacity),
      description,
      images,
      owner_id: req.user.id
    };
    
    console.log('📦 Creating warehouse with data:', warehouseData);

    const warehouse = await Warehouse.create(warehouseData);

    const createdWarehouse = await Warehouse.findByPk(warehouse.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    console.log('✅ Warehouse created successfully:', warehouse.id);

    res.status(201).json({
      success: true,
      message: 'Warehouse created successfully',
      warehouse: createdWarehouse
    });
  } catch (error) {
    console.error('❌ Error creating warehouse:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
};

const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, address, price_per_day, capacity, description } = req.body;

    // Admin can edit any warehouse, others can only edit their own
    const whereClause = req.user.role === 'admin' 
      ? { id } 
      : { id, owner_id: req.user.id };
    
    const warehouse = await Warehouse.findOne({
      where: whereClause
    });

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found or unauthorized'
      });
    }

    // Handle image updates - merge existing images with new uploads
    let images = [];
    
    // Parse existing images to keep (sent from frontend)
    if (req.body.existingImages) {
      try {
        const existingImages = JSON.parse(req.body.existingImages);
        images = [...existingImages];
      } catch (e) {
        console.error('Error parsing existingImages:', e);
        images = warehouse.images || [];
      }
    } else {
      // If no existing images specified, keep current ones
      images = warehouse.images || [];
    }
    
    // Add new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);
      images = [...images, ...newImages];
    }

    await warehouse.update({
      name: name || warehouse.name,
      location: location || warehouse.location,
      address: address || warehouse.address,
      price_per_day: price_per_day ? parseFloat(price_per_day) : warehouse.price_per_day,
      capacity: capacity ? parseInt(capacity) : warehouse.capacity,
      description: description || warehouse.description,
      images
    });

    const updatedWarehouse = await Warehouse.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Warehouse updated successfully',
      warehouse: updatedWarehouse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;

    // Admin can delete any warehouse, others can only delete their own
    const whereClause = req.user.role === 'admin' 
      ? { id } 
      : { id, owner_id: req.user.id };

    const warehouse = await Warehouse.findOne({
      where: whereClause
    });

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found or unauthorized'
      });
    }

    await warehouse.update({ status: 'inactive' });

    res.json({
      success: true,
      message: 'Warehouse deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getWarehouses,
  getUserWarehouses,
  getWarehouseById,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse
};