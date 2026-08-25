// 1. จับฟอร์มและ element ที่ต้องใช้
const loginForm = document.getElementById('loginForm');
const messageBox = document.getElementById('message');

// 2. ดักจับ event ตอนกดปุ่ม submit
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault(); // ป้องกันไม่ให้หน้าเว็บ reload แบบปกติ

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    // 3. ยิง request ไปที่ Backend
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      // 4. ถ้า Backend ตอบว่า error (400, 401 เป็นต้น)
      showMessage(data.message, 'error');
      return;
    }

    // 5. login สำเร็จ → พาไปหน้าตามสิทธิ์
    if (data.user.role === 'admin') {
      window.location.href = '/admin.html';
    } else {
      window.location.href = '/home.html';
    }

  } catch (err) {
    showMessage('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่', 'error');
  }
});

// ฟังก์ชันช่วยแสดงข้อความ
function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
}