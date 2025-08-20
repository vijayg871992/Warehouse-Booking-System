const sequelize = require('./config/database');
const Warehouse = require('./models/Warehouse');

// List of prohibited images from previous versions
const oldImages = [
  'photo-1586528116311-ad8dd3c8310d',
  'photo-1553413077-190dd305871c', 
  'photo-1565519312-2a8b5cfa6e23',
  'photo-1587293852726-70cdb56c2866',
  'photo-1513475382585-d06e58bcb0e0',
  'photo-1566576912321-d58ddd7a6088',
  'photo-1558618047-3c8c76ca7d13',
  'photo-1580674684081-7617fbf3d745',
  'photo-1551489186-cf8726f514f8',
  'photo-1608042314453-ae338d80c427',
  'photo-1567427018141-95ea69de386c',
  'photo-1605902711834-8b11c3e3ef75',
  'photo-1589939705384-5185137a7f0f',
  'photo-1592503254549-d83d24a4dfab',
  'photo-1571019613454-1cb2f99b2d8b'
];

async function verifyImages() {
  await sequelize.authenticate();
  const warehouses = await Warehouse.findAll();
  
  console.log('🔍 VERIFICATION CHECK 1/2: Checking all warehouse images...');
  let foundOldImage = false;
  
  warehouses.forEach((w, i) => {
    console.log(`${i+1}. ${w.name}: ${w.images?.length || 0} images`);
    const images = w.images || [];
    images.forEach((img, j) => {
      // Check if this image matches any old prohibited images
      const hasOldImage = oldImages.some(oldImg => img.includes(oldImg));
      if (hasOldImage) {
        console.log(`❌ FOUND OLD IMAGE: ${img}`);
        foundOldImage = true;
      }
    });
  });
  
  if (!foundOldImage) {
    console.log('✅ VERIFICATION 1/2 PASSED: No old images detected');
  } else {
    console.log('❌ VERIFICATION 1/2 FAILED: Old images still present');
  }
  
  // Second verification check
  console.log('\n🔍 VERIFICATION CHECK 2/2: Double checking for inappropriate images...');
  foundOldImage = false;
  
  warehouses.forEach((w, i) => {
    const images = w.images || [];
    images.forEach((img) => {
      const hasOldImage = oldImages.some(oldImg => img.includes(oldImg));
      if (hasOldImage) {
        console.log(`❌ FOUND OLD IMAGE IN SECOND CHECK: ${img}`);
        foundOldImage = true;
      }
    });
  });
  
  if (!foundOldImage) {
    console.log('✅ VERIFICATION 2/2 PASSED: Confirmed no old images remain');
    console.log('🎉 ALL VERIFICATIONS COMPLETE: Images successfully replaced');
  } else {
    console.log('❌ VERIFICATION 2/2 FAILED: Old images still present');
  }
  
  process.exit(0);
}

verifyImages();