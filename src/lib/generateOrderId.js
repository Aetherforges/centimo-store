export function generateOrderId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";

  for (let index = 0; index < 8; index += 1) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }

  return id;
}
