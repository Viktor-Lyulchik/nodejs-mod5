import createHttpError from 'http-errors';
import { saveFileToCloudinary } from '../utils/saveFileToCloudinary.js';
import { User } from '../models/user.js';

// У req.file зберігається такий об’єкт (для multer.memoryStorage()):
// {
//   fieldname: 'avatar',            // назва поля у формі
//   originalname: 'download.jpeg',  // оригінальне ім’я файлу на клієнті
//   encoding: '7bit',               // тип кодування передавання
//   mimetype: 'image/jpeg',         // MIME-тип файлу
//   size: 12345,                    // розмір у байтах
//   buffer: <Buffer ff d8 ff ...>   // вміст файлу (Buffer)
// }

export const updateUserAvatar = async (req, res, next) => {
  if (!req.file) {
    next(createHttpError(400, 'No file'));
    return;
  }

  const result = await saveFileToCloudinary(req.file.buffer);

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: result.secure_url },
    { new: true },
  );

  res.status(200).json({ url: user.avatar });
};

// Інші методи Multer

// array(fieldname, maxCount) — дозволяє завантажувати кілька файлів під одним ім’ям поля:
// app.post('/students', upload.array('photos', 10), (req, res, next) => {
//   // req.files — масив файлів
// });

// fields(fields) — дозволяє завантажувати файли з кількох різних полів:

// app.post('/students', upload.fields([
//   { name: 'avatar', maxCount: 1 },
//   { name: 'gallery', maxCount: 8 }
// ]), (req, res, next) => {
//   // req.files.avatar, req.files.gallery
// });
