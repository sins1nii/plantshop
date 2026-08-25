// เช็คว่า login อยู่หรือยัง (ใช้ก่อนเข้าถึง route ที่ต้อง login)
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
  }
  next();
}

// เช็คว่าเป็น admin หรือไม่ (ใช้ก่อนเข้าถึง route ของ admin)
function requireAdmin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง' });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };