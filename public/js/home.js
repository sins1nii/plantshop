// 1. จับ element ที่ต้องใช้
const welcomeText = document.getElementById('welcomeText');
const logoutBtn = document.getElementById('logoutBtn');
const shopNowBtn = document.getElementById('shopNowBtn');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navbarLinks = document.getElementById('navbarLinks');

// 2. เช็คว่า user login อยู่จริงไหม โดยถาม Backend ผ่าน GET /api/me
//    ทำไมต้องเช็คตรงนี้: เพื่อกัน user ที่ไม่ได้ login พิมพ์ URL "/home.html" เข้ามาตรงๆ
async function checkAuth() {
  try {
    const response = await fetch('/api/me');

    if (!response.ok) {
      // ไม่ได้ login (401) → เด้งกลับไปหน้า login ทันที
      window.location.replace('/login.html');
      return;
    }

    const data = await response.json();
    // 3. เอาชื่อผู้ใช้จาก Backend มาแสดงผล (ไม่เชื่อค่าจาก frontend เอง)
    welcomeText.textContent = `Welcome, ${data.user.name}`;

  } catch (err) {
    // เชื่อมต่อ server ไม่ได้ (server ล่ม / เน็ตหลุด) → ปลอดภัยไว้ก่อน พาไปหน้า login
    window.location.replace('/login.html');
  }
}

checkAuth();

// 4. ปุ่ม Logout: บอก Backend ให้เคลียร์ session แล้วพากลับไปหน้า login
logoutBtn.addEventListener('click', async () => {
  try {
    await fetch('/api/logout', { method: 'POST' });
  } catch (err) {
    // ต่อให้ request พลาด ก็ยังพา user กลับไปหน้า login เหมือนเดิม
  }
  window.location.href = '/login.html';
});

// 5. ปุ่ม SHOP NOW: พาไปหน้า Shop
shopNowBtn.addEventListener('click', () => {
  window.location.href = '/shop.html';
});

// 6. แฮมเบอร์เกอร์เมนู (มือถือ): กดแล้วสลับเปิด/ปิดเมนู
hamburgerBtn.addEventListener('click', () => {
  navbarLinks.classList.toggle('open');
});
