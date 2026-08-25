const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Order = require('../models/Order');
const { requireAdmin } = require('../middleware/auth');

// GET /api/admin/users - ดูผู้ใช้ทั้งหมด (admin เท่านั้น)
router.get('/users', requireAdmin, async (req, res) => {
  try {
    // .select('-password') = ดึงทุก field ยกเว้น password
    // ป้องกันไม่ให้ password hash หลุดไปที่ frontend แม้แต่ในหน้า admin
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// GET /api/admin/orders - ดูคำสั่งซื้อทั้งหมดของทุกคน (admin เท่านั้น)
router.get('/orders', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// หมายเหตุ: การจัดการสินค้า (เพิ่ม/แก้ไข/ลบ) ไม่ได้อยู่ในไฟล์นี้
// เพราะ routes/products.js มี POST/PUT/DELETE ที่ path /api/products
// พร้อม requireAdmin ป้องกันไว้แล้ว ไม่ต้องเขียนซ้ำที่นี่

module.exports = router;