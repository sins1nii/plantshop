// admin.js - Product / User / Order management
// สำคัญ: การป้องกันที่แท้จริงอยู่ที่ Backend (middleware เช็ค role="admin" ทุก /api/admin/* route)
// เช็คตรงนี้ (frontend) แค่ทำเพื่อ UX (กันไม่ให้ user ธรรมดาเห็นหน้านี้เฉยๆ)
// ต่อให้ user ธรรมดาแก้โค้ด frontend เอง ก็ยังยิง API ผ่าน middleware ฝั่ง server ไม่ได้อยู่ดี

const messageBox = document.getElementById('message');

async function init() {
  const user = await checkAuth(); // มาจาก navbar.js, คืนค่า user object หรือ null
  if (!user) return; // checkAuth เด้งไป login ให้แล้วถ้าไม่ได้ login

  if (user.role !== 'admin') {
    // login อยู่ แต่ไม่ใช่ admin -> เด้งกลับหน้า home ไม่ให้เข้าหน้านี้
    window.location.replace('/home.html');
    return;
  }

  loadProducts();
  loadUsers();
  loadOrders();
}

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  setTimeout(() => { messageBox.textContent = ''; messageBox.className = 'message'; }, 2500);
}

/* ===================== TAB SWITCHING ===================== */
document.querySelectorAll('.admin-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(c => c.style.display = 'none');

    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).style.display = 'block';
  });
});

/* ===================== PRODUCTS ===================== */
const productsTableBody = document.getElementById('productsTableBody');
const productModal = document.getElementById('productModal');
const productForm = document.getElementById('productForm');
const productModalTitle = document.getElementById('productModalTitle');

async function loadProducts() {
  try {
    const response = await fetch('/api/products'); // list ใช้ endpoint public ก็ได้ ข้อมูลชุดเดียวกัน
    const products = await response.json();
    renderProductsTable(products);
  } catch (err) {
    productsTableBody.innerHTML = '<tr><td colspan="6">โหลดข้อมูลไม่สำเร็จ</td></tr>';
  }
}

function renderProductsTable(products) {
  if (products.length === 0) {
    productsTableBody.innerHTML = '<tr><td colspan="6">ยังไม่มีสินค้า</td></tr>';
    return;
  }

  productsTableBody.innerHTML = products.map(p => `
    <tr>
      <td><img src="${p.image}" class="admin-thumb" alt="${p.name}"></td>
      <td>${p.name}</td>
      <td>฿${p.price}</td>
      <td>${p.category}</td>
      <td>${p.stock}</td>
      <td>
        <button class="btn-edit" data-id="${p._id}">แก้ไข</button>
        <button class="btn-delete" data-id="${p._id}">ลบ</button>
      </td>
    </tr>
  `).join('');

  // เก็บข้อมูลสินค้าทั้งชุดไว้ใช้ตอนกด "แก้ไข" (เติมฟอร์มจากของเดิม)
  productsTableBody.dataset.cache = JSON.stringify(products);

  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => openEditProduct(btn.dataset.id));
  });
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteProduct(btn.dataset.id));
  });
}

document.getElementById('addProductBtn').addEventListener('click', () => {
  productForm.reset();
  document.getElementById('productId').value = '';
  productModalTitle.textContent = 'เพิ่มสินค้าใหม่';
  productModal.style.display = 'flex';
});

document.getElementById('cancelProductBtn').addEventListener('click', () => {
  productModal.style.display = 'none';
});

function openEditProduct(id) {
  const products = JSON.parse(productsTableBody.dataset.cache || '[]');
  const p = products.find(item => item._id === id);
  if (!p) return;

  document.getElementById('productId').value = p._id;
  document.getElementById('p-name').value = p.name;
  document.getElementById('p-price').value = p.price;
  document.getElementById('p-description').value = p.description;
  document.getElementById('p-category').value = p.category;
  document.getElementById('p-stock').value = p.stock;
  document.getElementById('p-image').value = p.image;

  productModalTitle.textContent = 'แก้ไขสินค้า';
  productModal.style.display = 'flex';
}

// เพิ่ม / แก้ไข สินค้า -> เขียนลง MongoDB ผ่าน Backend
// ถ้ามี productId แปลว่าแก้ไข (PUT) ถ้าไม่มีแปลว่าเพิ่มใหม่ (POST)
productForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('productId').value;
  const payload = {
    name: document.getElementById('p-name').value,
    price: Number(document.getElementById('p-price').value),
    description: document.getElementById('p-description').value,
    category: document.getElementById('p-category').value,
    stock: Number(document.getElementById('p-stock').value),
    image: document.getElementById('p-image').value
  };

  // หมายเหตุ: ใช้ path /api/products (ไม่ใช่ /api/admin/products)
  // เพราะ backend implement route เพิ่ม/แก้ไขสินค้าไว้ที่ /api/products
  // โดยมี middleware requireAdmin ป้องกันไว้อยู่แล้ว
  const url = id ? `/api/products/${id}` : '/api/products';
  const method = id ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || 'บันทึกไม่สำเร็จ', 'error');
      return;
    }

    productModal.style.display = 'none';
    showMessage('บันทึกข้อมูลสินค้าสำเร็จ', 'success');
    loadProducts(); // โหลดตารางใหม่ ให้เห็นข้อมูลล่าสุดจาก MongoDB
  } catch (err) {
    showMessage('เกิดข้อผิดพลาดในการเชื่อมต่อ', 'error');
  }
});

async function deleteProduct(id) {
  if (!confirm('ยืนยันการลบสินค้านี้?')) return;

  try {
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || 'ลบไม่สำเร็จ', 'error');
      return;
    }
    showMessage('ลบสินค้าแล้ว', 'success');
    loadProducts();
  } catch (err) {
    showMessage('เกิดข้อผิดพลาดในการเชื่อมต่อ', 'error');
  }
}

/* ===================== USERS (read-only) ===================== */
const usersTableBody = document.getElementById('usersTableBody');

async function loadUsers() {
  try {
    const response = await fetch('/api/admin/users');
    const users = await response.json();

    if (!response.ok) {
      usersTableBody.innerHTML = '<tr><td colspan="3">ไม่มีสิทธิ์เข้าถึงข้อมูลนี้</td></tr>';
      return;
    }

    if (users.length === 0) {
      usersTableBody.innerHTML = '<tr><td colspan="3">ยังไม่มีผู้ใช้ลงทะเบียน</td></tr>';
      return;
    }

    usersTableBody.innerHTML = users.map(u => `
      <tr>
        <td>${u.username}</td>
        <td>${u.name}</td>
        <td>${new Date(u.createdAt).toLocaleDateString('th-TH')}</td>
      </tr>
    `).join('');
  } catch (err) {
    usersTableBody.innerHTML = '<tr><td colspan="3">โหลดข้อมูลไม่สำเร็จ</td></tr>';
  }
}

/* ===================== ORDERS (read-only) ===================== */
const ordersTableBody = document.getElementById('ordersTableBody');

async function loadOrders() {
  try {
    const response = await fetch('/api/admin/orders');
    const orders = await response.json();

    if (!response.ok) {
      ordersTableBody.innerHTML = '<tr><td colspan="4">ไม่มีสิทธิ์เข้าถึงข้อมูลนี้</td></tr>';
      return;
    }

    if (orders.length === 0) {
      ordersTableBody.innerHTML = '<tr><td colspan="4">ยังไม่มีคำสั่งซื้อ</td></tr>';
      return;
    }

    ordersTableBody.innerHTML = orders.map(o => `
      <tr>
        <td>${o.userName}</td>
        <td>${o.items.map(i => `${i.productName} × ${i.quantity}`).join('<br>')}</td>
        <td>฿${o.totalAmount}</td>
        <td>${new Date(o.createdAt).toLocaleString('th-TH')}</td>
      </tr>
    `).join('');
  } catch (err) {
    ordersTableBody.innerHTML = '<tr><td colspan="4">โหลดข้อมูลไม่สำเร็จ</td></tr>';
  }
}

init();
