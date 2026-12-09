const crypto = require('crypto');

const httpError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const hash = (value) => crypto.createHash('sha256').update(value).digest();

// Проверка включается, только если задан API_TOKEN
module.exports.checkToken = (token) => (req, res, next) => {
  if (!token) return next();

  const header = req.get('authorization') || '';
  if (crypto.timingSafeEqual(hash(header), hash(`Bearer ${token}`))) {
    return next();
  }
  return next(httpError(401, 'Необходима авторизация'));
};

module.exports.createBodyData = (req, res, next) => {
  const { body } = req;

  // Пустой список нельзя пропускать: он заменил бы собой всю таблицу
  if (!Array.isArray(body) || body.length === 0) {
    return next(httpError(400, 'Ожидается непустой массив позиций'));
  }
  if (!body.every((i) => i && typeof i === 'object' && !Array.isArray(i))) {
    return next(httpError(400, 'Каждая позиция должна быть объектом'));
  }

  const articles = new Map();
  body.forEach(({ art, name, place }) => {
    if (!articles.has(art)) {
      articles.set(art, { art, name, place: [] });
    }
    articles.get(art).place.push(place);
  });
  req.data = [...articles.values()];

  return next();
};
