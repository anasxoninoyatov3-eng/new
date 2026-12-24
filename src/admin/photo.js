/* Фото сжимается в браузере и хранится прямо в документе Firestore (лимит документа 1 МБ),
   поэтому Firebase Storage и платный тариф не нужны. */
export async function compress(file, side = 640) {
  const image = await createImageBitmap(file);
  const k = Math.min(1, side / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * k);
  canvas.height = Math.round(image.height * k);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.74);
}
