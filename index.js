const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { getTable, postTable } = require('./controller');
const { checkToken, createBodyData } = require('./middlewares');

const app = express();
const {
  PORT = 3002,
  MONGODB = 'mongodb://127.0.0.1:27017/test',
  API_TOKEN,
} = process.env;
const urlList = [
  'https://sclad.tafontend.ru',
];

mongoose.connect(MONGODB);

app.use(
  cors({
    origin: urlList,
    credentials: true,
  })
);

app.get('/', getTable);
app.post(
  '/1c',
  checkToken(API_TOKEN),
  express.json({ limit: '50mb' }),
  createBodyData,
  postTable
);

app.use((err, req, res, next) => {
  const { statusCode = 500, message } = err;
  console.log(err);
  res.status(statusCode).send({
    message: statusCode === 500 ? 'На сервере произошла ошибка' : message,
  });
});

app.listen(PORT, () => {
  console.log(`Слушаем порт ${PORT}`);
  if (!API_TOKEN) {
    console.warn('API_TOKEN не задан: POST /1c доступен без авторизации');
  }
});
