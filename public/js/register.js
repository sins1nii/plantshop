const registerForm = document.getElementById('registerForm');
const messageBox = document.getElementById('message');

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value;
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message, 'error');
      return;
    }

    // สมัครสำเร็จ → แสดงข้อความ แล้วพากลับไป login หลัง 1.5 วินาที
    showMessage('สมัครสมาชิกสำเร็จ กำลังพาไปหน้าเข้าสู่ระบบ...', 'success');
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 1500);

  } catch (err) {
    showMessage('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่', 'error');
  }
});

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
}