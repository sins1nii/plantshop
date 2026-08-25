const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { requireLogin } = require('../middleware/auth');

// POST /api/checkout
// นี่คือหัวใจของระบบสต็อก (สเปคข้อ 12-13)
// ใช้ MongoDB Transaction เพื่อการันตีว่า "ลดสต็อก" กับ "สร้าง Order"
// จะสำเร็จไปด้วยกันทั้งคู่ หรือไม่สำเร็จทั้งคู่ (ไม่มีเคสลดสต็อกไปแล้วแต่ order ไม่ถูกสร้าง)
router.post('/checkout', requireLogin, async (req, res) => {
  const { items } = req.body; // items = [{ productId, quantity }, ...] จาก cart.js

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'ตะกร้าว่างเปล่า' });
  }

  const session = await mongoose.startSession();

  try {
    let savedOrder;

    await session.withTransaction(async () => {
      const orderItems = [];
      let totalAmount = 0;

      for (const cartItem of items) {
        // ดึงสินค้าจริงจาก MongoDB ภายใน transaction (ไม่เชื่อ price/stock จาก frontend)
        const product = await Product.findById(cartItem.productId).session(session);

        if (!product) {
          throw new Error('พบสินค้าบางรายการที่ไม่มีอยู่ในระบบแล้ว');
        }

        // เช็คสต็อกจริง ณ ขณะนี้ ถ้าไม่พอ -> โยน error ทันที
        // withTransaction จะ rollback การเปลี่ยนแปลงทั้งหมดที่ทำไปก่อนหน้าในลูปนี้อัตโนมัติ
        if (product.stock < cartItem.quantity) {
          throw new Error(`สินค้า "${product.name}" เหลือไม่พอ (คงเหลือ ${product.stock})`);
        }

        // ลดสต็อกจริงใน MongoDB
        product.stock -= cartItem.quantity;
        await product.save({ session });

        orderItems.push({
          productId: product._id,
          productName: product.name,
          image: product.image,       // ← เพิ่มบรรทัดนี้
          price: product.price,
          quantity: cartItem.quantity
        });

        totalAmount += product.price * cartItem.quantity;
      }

      const newOrder = new Order({
        userId: req.session.user.id,
        userName: req.session.user.name,
        items: orderItems,
        totalAmount
      });

      await newOrder.save({ session });
      savedOrder = newOrder;
    });

    res.status(201).json({ message: 'สั่งซื้อสำเร็จ', order: savedOrder });

  } catch (err) {
    // ถ้า throw error ที่ไหนก็ตามในลูปด้านบน จะมาลงที่นี่
    // transaction จะไม่ commit อะไรเลย = สต็อกไม่ถูกลด, ไม่มี order ถูกสร้าง
    res.status(400).json({ message: err.message || 'ชำระเงินไม่สำเร็จ กรุณาลองใหม่' });
  } finally {
    session.endSession();
  }
});

// GET /api/orders - ดูคำสั่งซื้อของตัวเอง (user ที่ login อยู่)
router.get('/orders', requireLogin, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.session.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// GET /api/orders/:id - ดูคำสั่งซื้อรายการเดียว
router.get('/orders/:id', requireLogin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อนี้' });
    }
    // กันไม่ให้ user คนอื่นดู order ของคนอื่น (ยกเว้น admin)
    const isOwner = order.userId.toString() === req.session.user.id;
    const isAdmin = req.session.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

module.exports = router;
