import multer from 'multer';
export const foto = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }).single('foto');
export const extension = b =>
  b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpg' :
  b.subarray(0, 4).toString('hex') === '89504e47' ? 'png' :
  b.toString('ascii', 8, 12) === 'WEBP' ? 'webp' : null;
