// cart-utils.js - จัดการตะกร้าสินค้าฝั่ง frontend ด้วย localStorage
//
// ทำไมใช้ localStorage แทนการเก็บใน MongoDB:
// ตะกร้าเป็นแค่ "ของชั่วคราวก่อนจ่ายเงิน" ยังไม่ใช่ข้อมูลจริงของระบบ
// สเปคข้อ 12 บอกแค่ว่า "สต็อก" ห้ามเชื่อจาก localStorage/frontend เท่านั้น
// ส่วนตะกร้า (รายการที่ยังไม่ checkout) เก็บฝั่ง frontend ได้ตามปกติ
// ของจริง (Order + ลดสต็อก) จะถูกสร้างที่ Backend ตอนกด PAY NOW เท่านั้น
// -> ราคาและสต็อกจริงจะถูกตรวจสอบซ้ำที่ server เสมอ ต่อให้ localStorage ถูกแก้ไข

const CART_KEY = 'plantShopCart';

function getCart() {
  const raw = localStorage.getItem(CART_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// เพิ่มสินค้าลงตะกร้า (เช็ค stock ฝั่ง frontend เบื้องต้น เพื่อ UX ที่ดี
// แต่การเช็คจริงที่ตัดสินผลเกิดขึ้นที่ server ตอน checkout)
function addToCart(product, qty = 1) {
  const cart = getCart();
  const existing = cart.find(item => item.productId === product._id);

  if (existing) {
    if (existing.quantity + qty > product.stock) {
      return { ok: false, message: 'สินค้าในตะกร้าครบตามจำนวนสต็อกแล้ว' };
    }
    existing.quantity += qty;
  } else {
    if (qty > product.stock) {
      return { ok: false, message: 'สินค้าคงเหลือไม่พอ' };
    }
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock, // เก็บไว้เทียบตอนเพิ่ม/ลดจำนวนในตะกร้า (ค่าอ้างอิงเท่านั้น)
      quantity: qty
    });
  }

  saveCart(cart);
  return { ok: true };
}

function removeFromCart(productId) {
  const cart = getCart().filter(item => item.productId !== productId);
  saveCart(cart);
}

function updateQuantity(productId, newQty) {
  const cart = getCart();
  const item = cart.find(i => i.productId === productId);
  if (!item) return { ok: false };

  if (newQty <= 0) {
    removeFromCart(productId);
    return { ok: true };
  }
  if (newQty > item.stock) {
    return { ok: false, message: 'จำนวนเกินสต็อกที่มี' };
  }
  item.quantity = newQty;
  saveCart(cart);
  return { ok: true };
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
}

function getCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
