const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { requireAdmin } = require('../middleware/auth');

// GET /api/products - ดูสินค้าทั้งหมด (ใครก็ดูได้ ไม่ต้อง login)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// GET /api/products/:id - ดูสินค้าชิ้นเดียว
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'ไม่พบสินค้านี้' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// POST /api/products - เพิ่มสินค้าใหม่ (admin เท่านั้น)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, price, description, category, stock, image } = req.body;

    if (!name || !price || !description || !category || !image) {
      return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' });
    }

    const newProduct = new Product({
      name, price, description, category, stock, image
    });
    await newProduct.save();

    res.status(201).json({ message: 'เพิ่มสินค้าสำเร็จ', product: newProduct });
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// PUT /api/products/:id - แก้ไขสินค้า (admin เท่านั้น)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { name, price, description, category, stock, image } = req.body;

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, description, category, stock, image },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: 'ไม่พบสินค้านี้' });
    }

    res.json({ message: 'แก้ไขสินค้าสำเร็จ', product: updatedProduct });
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

// DELETE /api/products/:id - ลบสินค้า (admin เท่านั้น)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ message: 'ไม่พบสินค้านี้' });
    }
    res.json({ message: 'ลบสินค้าสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
});

module.exports = router;