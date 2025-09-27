// src/middleware/logger.js
import fs from 'fs';
import path from 'path';
import pino from 'pino';
import pinoHttp from 'pino-http';
import * as rfs from 'rotating-file-stream';

// ------------------- Налаштування -------------------

// Папка для логів
const logDir = path.join(process.cwd(), 'logs');

// Створюємо папку logs, якщо її нема
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Видаляємо архіви старші DEEP_OF_LOG днів
const retentionDays = process.env.DEEP_OF_LOG;
fs.readdir(logDir, (err, files) => {
  if (err) return console.error(err);
  const now = Date.now();
  files.forEach((file) => {
    if (file.endsWith('.gz')) {
      const filePath = path.join(logDir, file);
      fs.stat(filePath, (err, stats) => {
        if (err) return console.error(err);
        const ageInDays = (now - stats.mtimeMs) / (1000 * 60 * 60 * 24);
        if (ageInDays > retentionDays) {
          fs.unlink(filePath, (err) => {
            if (err) console.error(err);
            else console.log(`Deleted old log: ${file}`);
          });
        }
      });
    }
  });
});

// ------------------- Стріми для мультистріму -------------------

// Консоль (pretty)
const prettyTransport = pino.transport({
  target: 'pino-pretty',
  options: {
    colorize: true,
    translateTime: 'HH:MM:ss',
    ignore: 'pid,hostname',
    messageFormat: '{req.method} {req.url} {res.statusCode} - {responseTime}ms',
    hideObject: true,
  },
});

// Файл з ротацією
const rotatingStream = rfs.createStream('app.log', {
  interval: '1d', // новий файл щодня
  size: '10M', // або новий файл після 10 MB
  path: logDir,
  compress: 'gzip', // старі логи стискаються
});

// ------------------- Мультистрім -------------------
const streams = [
  { level: 'info', stream: prettyTransport },
  { level: 'info', stream: rotatingStream },
];

const logger = pinoHttp({
  level: 'info',
  logger: pino({}, pino.multistream(streams)),
});

export { logger };
