require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  {
    name: "Monstera Deliciosa",
    price: 450,
    description: "ไม้ประดับยอดนิยม ใบเป็นรูใหญ่สวยงาม ปลูกง่าย เหมาะกับผู้เริ่มต้น",
    category: "Indoor Plants",
    stock: 10,
    image: "/images/monstera.jpg"
  },
  {
    name: "Monstera Albo",
    price: 2500,
    description: "มอนสเตอร่าด่างหายาก ใบมีลวดลายขาวสลับเขียวสวยงาม เป็นที่ต้องการของนักสะสม",
    category: "Rare Plants",
    stock: 5,
    image: "/images/monstera-albo.jpg"
  },
  {
    name: "ZZ Plant",
    price: 250,
    description: "ทนแล้งได้ดี ดูแลง่ายมาก เหมาะกับคนไม่มีเวลา ใบเขียวเป็นมัน",
    category: "Low Maintenance",
    stock: 15,
    image: "/images/zz-plant.jpg"
  },
  {
    name: "Rubber Plant",
    price: 380,
    description: "ยางอินเดีย ใบหนาสีเขียวเข้มเป็นมัน ช่วยฟอกอากาศได้ดี",
    category: "Indoor Plants",
    stock: 8,
    image: "/images/rubber-plant.jpg"
  },
  {
    name: "Fiddle Leaf Fig",
    price: 550,
    description: "ไทรใบสัก ทรงต้นสวยงาม ใบใหญ่เป็นเอกลักษณ์ นิยมตกแต่งบ้าน",
    category: "Indoor Plants",
    stock: 12,
    image: "/images/fiddle-leaf-fig.jpg"
  },
  {
    name: "Snake Plant",
    price: 180,
    description: "ลิ้นมังกร ทนทานสูง ปลูกง่าย ช่วยฟอกอากาศตอนกลางคืนได้ดี",
    category: "Low Maintenance",
    stock: 20,
    image: "/images/snake-plant.jpg"
  },
  {
    name: "Pothos",
    price: 120,
    description: "พลูด่าง ปลูกง่าย โตเร็ว เลื้อยสวยงาม เหมาะแขวนหรือตั้งโต๊ะ",
    category: "Low Maintenance",
    stock: 25,
    image: "/images/pothos.jpg"
  },
  {
    name: "Boston Fern",
    price: 300,
    description: "เฟินใบสวย ทรงพุ่มหนาแน่น ชอบความชื้น เหมาะแขวนระเบียง",
    category: "Outdoor Plants",
    stock: 10,
    image: "/images/boston-fern.jpg"
  },
  {
    name: "Lucky Bamboo",
    price: 200,
    description: "ไผ่มงคล เชื่อว่านำโชคลาภ ปลูกในน้ำหรือดินก็ได้ ดูแลง่าย",
    category: "Feng Shui Plants",
    stock: 18,
    image: "/images/lucky-bamboo.jpg"
  },
  {
    name: "Cactus",
    price: 150,
    description: "กระบองเพชรตั้งโต๊ะ ทนแล้งสุดๆ รดน้ำน้อย เหมาะกับคนงานยุ่ง",
    category: "Succulents",
    stock: 30,
    image: "/images/cactus.jpg"
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await Product.deleteMany({});
    console.log('🗑️  ลบสินค้าเก่าทั้งหมดแล้ว');

    await Product.insertMany(products);
    console.log(`✅ เพิ่มสินค้าใหม่ ${products.length} ชิ้นสำเร็จ`);

    await mongoose.disconnect();
    console.log('👋 ปิดการเชื่อมต่อแล้ว');
  } catch (err) {
    console.error('❌ เกิดข้อผิดพลาด:', err);
  }
}

seedDatabase();