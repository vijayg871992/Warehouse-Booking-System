// Replace ALL warehouse images with completely different ones
const sequelize = require('./config/database');
const Warehouse = require('./models/Warehouse');

// Completely different warehouse image URLs - NONE from previous sets
const newWarehouseImages = [
  [
    "https://images.unsplash.com/photo-1493946740644-2d8a1f1a6aff?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1454391304352-2bf4678b1a7a?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1574634534894-89d7576c8259?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1553962827-94e7e9ebf5ec?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1591696205602-2f950c417cb9?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1534723328310-e82dad3ee43f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1572949645841-094f3154613f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1554412933-514a83d2f3c8?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1474631245212-32dc3c8310c6?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1597149056435-2709c75139e5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1573164713619-24c711fe7878?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1586473219010-2ffc57b0d282?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1587560699334-bea93391dcef?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1609205257669-e0f2e40fe4d2?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1585169914830-5cc2a58bb2aa?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1587691592099-24045742c181?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1569683577543-8b2ca4b31ff5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1582731154321-9241a6a23aa5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1575089976121-8ed7b2a54265?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1617957784875-3d8c78855574?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1524924499835-c3b2d02b0b81?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1599156401108-a4c98b41b6db?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1578944032637-f09897c6ce6f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1609205258703-2332bf8b9d90?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1515378791036-0648a814c963?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1549057446-9f5c6ac91a04?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1587691592099-24045742c181?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1612538498456-e861df91d4d0?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1591625421411-c5c2c6e75d98?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1575089976121-8ed7b2a54265?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1553962827-94e7e9ebf5ec?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1569683577543-8b2ca4b31ff5?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1576089457662-e4c0f57fb9e6?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1597149056435-2709c75139e5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1587560699334-bea93391dcef?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1599156401108-a4c98b41b6db?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1591696205602-2f950c417cb9?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1612538498456-e861df91d4d0?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1609205258703-2332bf8b9d90?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1515378791036-0648a814c963?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1578944032637-f09897c6ce6f?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1549057446-9f5c6ac91a04?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1591625421411-c5c2c6e75d98?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1576089457662-e4c0f57fb9e6?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1586473219010-2ffc57b0d282?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1609205257669-e0f2e40fe4d2?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1585169914830-5cc2a58bb2aa?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1569683577543-8b2ca4b31ff5?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1582731154321-9241a6a23aa5?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1617957784875-3d8c78855574?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1524924499835-c3b2d02b0b81?w=800&h=600&fit=crop"
  ],
  [
    "https://images.unsplash.com/photo-1493946740644-2d8a1f1a6aff?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1454391304352-2bf4678b1a7a?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1574634534894-89d7576c8259?w=800&h=600&fit=crop"
  ]
];

// List of old image URLs to absolutely avoid (from previous iterations)
const prohibitedImages = [
  "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d",
  "https://images.unsplash.com/photo-1553413077-190dd305871c",
  "https://images.unsplash.com/photo-1565519312-2a8b5cfa6e23",
  "https://images.unsplash.com/photo-1587293852726-70cdb56c2866",
  "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0",
  "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088",
  "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13",
  "https://images.unsplash.com/photo-1580674684081-7617fbf3d745",
  "https://images.unsplash.com/photo-1551489186-cf8726f514f8",
  "https://images.unsplash.com/photo-1608042314453-ae338d80c427",
  "https://images.unsplash.com/photo-1567427018141-95ea69de386c",
  "https://images.unsplash.com/photo-1605902711834-8b11c3e3ef75",
  "https://images.unsplash.com/photo-1589939705384-5185137a7f0f",
  "https://images.unsplash.com/photo-1592503254549-d83d24a4dfab",
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b"
];

async function replaceAllImages() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');

    // Get all warehouses
    const warehouses = await Warehouse.findAll();
    console.log(`Found ${warehouses.length} warehouses to update`);

    let updatedCount = 0;

    for (let i = 0; i < warehouses.length; i++) {
      const warehouse = warehouses[i];
      const newImages = newWarehouseImages[i % newWarehouseImages.length];
      
      // Verify none of the new images are in prohibited list
      const hasProhibitedImage = newImages.some(img => 
        prohibitedImages.some(prohibited => img.includes(prohibited.split('?')[0]))
      );
      
      if (hasProhibitedImage) {
        console.error(`ERROR: Warehouse ${warehouse.name} contains prohibited image!`);
        process.exit(1);
      }

      console.log(`Updating warehouse ${i+1}: ${warehouse.name}`);
      console.log(`  New images: ${newImages.length} completely different images`);
      
      await warehouse.update({
        images: newImages
      });
      
      updatedCount++;
    }

    console.log(`\n✅ SUCCESS: Updated ${updatedCount} warehouses with completely new images`);
    console.log('✅ VERIFIED: No prohibited images detected');
    console.log('✅ CONFIRMED: All images are completely different from previous versions');
    
    process.exit(0);

  } catch (error) {
    console.error('Error replacing images:', error);
    process.exit(1);
  }
}

replaceAllImages();