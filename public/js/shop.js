// shop.js - โหลดสินค้าจาก MongoDB (ผ่าน Backend API) แล้ววาดเป็นการ์ด

checkAuth(); // มาจาก navbar.js

const productGrid = document.getElementById('productGrid');
const messageBox = document.getElementById('message');

// 1. ยิง request ไปขอสินค้าจาก Backend
//    Backend (routes/products.js) จะไปดึงข้อมูลจริงจาก MongoDB collection "products"
//    แล้วส่งกลับมาเป็น JSON -> นี่คือจุดเชื่อม Frontend <-> Backend <-> MongoDB ของหน้านี้
async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    const products = await response.json();

    if (!response.ok) {
      productGrid.innerHTML = '<p>ไม่สามารถโหลดสินค้าได้ ลองใหม่อีกครั้ง</p>';
      return;
    }

    renderProducts(products);

  } catch (err) {
    productGrid.innerHTML = '<p>เกิดข้อผิดพลาดในการเชื่อมต่อ</p>';
  }
}

// 2. วาด HTML การ์ดสินค้าจากข้อมูลที่ได้จาก MongoDB (ไม่มีข้อมูล hardcode ใน JS เลย)
function renderProducts(products) {
  if (products.length === 0) {
    productGrid.innerHTML = '<p>ยังไม่มีสินค้าในระบบ</p>';
    return;
  }

  productGrid.innerHTML = products.map(p => {
    const outOfStock = p.stock <= 0;
    return `
      <div class="product-card">
        <img src="${p.image}" alt="${p.name}" class="product-image">
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h3 class="product-name">${p.name}</h3>
          <p class="product-desc">${p.description}</p>
          <div class="product-meta">
            <span class="product-price">฿${p.price}</span>
            <span class="product-stock">${outOfStock ? '' : `คงเหลือ ${p.stock}`}</span>
          </div>
          ${
            outOfStock
              ? `<button class="btn-add-cart" disabled>สินค้าหมด</button>`
              : `<button class="btn-add-cart" data-id="${p._id}">เพิ่มลงตะกร้า</button>`
          }
        </div>
      </div>
    `;
  }).join('');

  attachAddToCartEvents(products);
}

// 3. ผูก event ให้ปุ่ม "เพิ่มลงตะกร้า" ทุกใบ
function attachAddToCartEvents(products) {
  document.querySelectorAll('.btn-add-cart[data-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = products.find(p => p._id === btn.dataset.id);
      const result = addToCart(product, 1); // addToCart มาจาก cart-utils.js

      if (!result.ok) {
        showMessage(result.message, 'error');
        return;
      }
      showMessage(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`, 'success');
    });
  });
}

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  setTimeout(() => { messageBox.textContent = ''; messageBox.className = 'message'; }, 2500);
}

loadProducts();
