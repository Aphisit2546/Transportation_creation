// utils/genId.js (ไฟล์ใหม่ แนะนำวางที่ src/utils/genId.js)
export const genId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
