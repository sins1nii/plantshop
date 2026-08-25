// navbar.js - ใช้ร่วมกันทุกหน้าที่ login แล้ว (home, shop, cart, contact)
// เหตุผลที่แยกไฟล์นี้ออกมา: home.js เดิมมีโค้ดเช็ค login + logout + hamburger
// ซ้ำกับที่ shop/cart/contact ต้องใช้ ถ้าก็อปวางซ้ำ 4 ที่ พอแก้บั๊กต้องแก้ 4 ที่
// เลยดึงมารวมไว้ที่เดียว (DRY - Don't Repeat Yourself)

const welcomeText = document.getElementById('welcomeText');
const logoutBtn = document.getElementById('logoutBtn');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navbarLinks = document.getElementById('navbarLinks');

// เช็คว่า login อยู่จริงไหม ทุกหน้าที่มี navbar นี้ต้องเรียกฟังก์ชันนี้
async function checkAuth() {
  try {
    const response = await fetch('/api/me');
    if (!response.ok) {
      window.location.replace('/login.html');
      return null;
    }
    const data = await response.json();
    if (welcomeText) welcomeText.textContent = `Welcome, ${data.user.name}`;
    return data.user; // คืนค่า user กลับไป เผื่อหน้านั้นต้องใช้ต่อ (เช่น admin เช็ค role)
  } catch (err) {
    window.location.replace('/login.html');
    return null;
  }
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch (err) {
      // ต่อให้ error ก็ยังพากลับไปหน้า login
    }
    window.location.href = '/login.html';
  });
}

if (hamburgerBtn) {
  hamburgerBtn.addEventListener('click', () => {
    navbarLinks.classList.toggle('open');
  });
}
