// cart.js - แสดงตะกร้า (จาก localStorage) + ระบบ checkout (คุยกับ MongoDB จริงตอนกด PAY NOW)

checkAuth(); // มาจาก navbar.js

const cartList = document.getElementById('cartList');
const cartSummary = document.getElementById('cartSummary');
const cartTotalEl = document.getElementById('cartTotal');
const messageBox = document.getElementById('message');

const checkoutModal = document.getElementById('checkoutModal');
const orderSummaryList = document.getElementById('orderSummaryList');
const modalTotal = document.getElementById('modalTotal');
const payStep = document.getElementById('payStep');
const successStep = document.getElementById('successStep');

// 1. วาดตะกร้าทั้งหมดจาก localStorage (getCart มาจาก cart-utils.js)
function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartList.innerHTML = '<p class="empty-cart">ยังไม่มีสินค้าในตะกร้า</p>';
    cartSummary.style.display = 'none';
    return;
  }

  cartList.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-image">
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <span class="cart-item-price">฿${item.price} / ชิ้น</span>
      </div>
      <div class="cart-controls">
        <button class="btn-qty" data-action="decrease" data-id="${item.productId}">-</button>
        <span class="cart-qty">${item.quantity}</span>
        <button class="btn-qty" data-action="increase" data-id="${item.productId}">+</button>
      </div>
      <div class="cart-item-subtotal">฿${item.price * item.quantity}</div>
      <button class="btn-remove" data-id="${item.productId}">ลบ</button>
    </div>
  `).join('');

  cartTotalEl.textContent = `฿${getCartTotal(cart)}`;
  cartSummary.style.display = 'block';

  attachCartEvents();
}

// 2. ปุ่ม +/- และลบ
function attachCartEvents() {
  document.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cart = getCart();
      const item = cart.find(i => i.productId === btn.dataset.id);
      const delta = btn.dataset.action === 'increase' ? 1 : -1;

      const result = updateQuantity(item.productId, item.quantity + delta);
      if (!result.ok) {
        showMessage(result.message, 'error');
        return;
      }
      renderCart();
    });
  });

  document.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      removeFromCart(btn.dataset.id);
      renderCart();
    });
  });
}

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  setTimeout(() => { messageBox.textContent = ''; messageBox.className = 'message'; }, 2500);
}

// 3. เปิด modal สรุปคำสั่งซื้อ (ยังไม่ได้จ่ายเงินจริง แค่แสดง UI)
document.getElementById('checkoutBtn').addEventListener('click', () => {
  const cart = getCart();
  orderSummaryList.innerHTML = cart.map(item => `
    <div class="order-summary-row">
      <span>${item.name} × ${item.quantity}</span>
      <span>฿${item.price * item.quantity}</span>
    </div>
  `).join('');
  modalTotal.textContent = `฿${getCartTotal(cart)}`;

  payStep.style.display = 'block';
  successStep.style.display = 'none';
  checkoutModal.style.display = 'flex';
});

document.getElementById('cancelCheckoutBtn').addEventListener('click', () => {
  checkoutModal.style.display = 'none';
});

// 4. กด PAY NOW = จุดที่คุยกับ Backend จริง
//    Backend จะ: เช็คสต็อกจริงใน MongoDB -> ลดสต็อก -> สร้าง Order -> ตอบกลับ
//    ราคาที่ใช้คำนวณจริงมาจาก MongoDB ฝั่ง server เสมอ (ไม่เชื่อราคาที่ frontend ส่งไป)
document.getElementById('payNowBtn').addEventListener('click', async () => {
  const cart = getCart();
  const payNowBtn = document.getElementById('payNowBtn');
  payNowBtn.disabled = true;
  payNowBtn.textContent = 'กำลังดำเนินการ...';

  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      // เช่น สต็อกไม่พอ -> server ปฏิเสธ ไม่สร้าง order ไม่ลดสต็อก
      payStep.style.display = 'block';
      checkoutModal.style.display = 'none';
      showMessage(data.message || 'ชำระเงินไม่สำเร็จ กรุณาลองใหม่', 'error');
      renderCart(); // โหลดใหม่เผื่อสต็อกเปลี่ยนไปแล้วจากคนอื่น
      return;
    }

    // 5. checkout สำเร็จ -> เคลียร์ตะกร้าฝั่ง frontend แล้วแสดงข้อความสำเร็จ
    clearCart();
    payStep.style.display = 'none';
    successStep.style.display = 'block';

  } catch (err) {
    checkoutModal.style.display = 'none';
    showMessage('เกิดข้อผิดพลาดในการเชื่อมต่อ', 'error');
  } finally {
    payNowBtn.disabled = false;
    payNowBtn.textContent = 'PAY NOW';
  }
});

document.getElementById('backToShopBtn').addEventListener('click', () => {
  window.location.href = '/shop.html';
});

renderCart();
