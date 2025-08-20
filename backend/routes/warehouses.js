// /backend/routes/warehouses.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const warehouseController = require('../controllers/warehouseController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'warehouse-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024
  }
});

router.get('/warehouses/my', authenticateToken, warehouseController.getUserWarehouses);
router.get('/warehouses/:id', warehouseController.getWarehouseById);
router.get('/warehouses', warehouseController.getWarehouses);
router.post('/warehouses', 
  authenticateToken, 
  authorizeRole('owner', 'admin'), 
  upload.array('images', 5), 
  warehouseController.createWarehouse
);
router.put('/warehouses/:id', 
  authenticateToken, 
  authorizeRole('owner', 'admin'), 
  upload.array('images', 5), 
  warehouseController.updateWarehouse
);
router.delete('/warehouses/:id', 
  authenticateToken, 
  authorizeRole('owner', 'admin'), 
  warehouseController.deleteWarehouse
);

module.exports = router;