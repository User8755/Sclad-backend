const Article = require('./model');

// Новые данные пишутся во временную коллекцию, которая затем одной операцией
// заменяет основную. При любой ошибке старые данные остаются на месте.
const replaceAll = async (data) => {
  const { db } = Article;
  const name = `${Article.collection.collectionName}_tmp_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const Staging = db.model(name, Article.schema, name);

  try {
    await Staging.createCollection();
    // Уникальные индексы должны быть готовы до вставки
    await Staging.createIndexes();
    await Staging.insertMany(data);
    await Staging.collection.rename(Article.collection.collectionName, {
      dropTarget: true,
    });
  } catch (e) {
    await Staging.collection.drop().catch(() => {});
    throw e;
  } finally {
    db.deleteModel(name);
  }
};

module.exports.postTable = (req, res, next) => {
  replaceAll(req.data)
    .then(() => res.end())
    .catch((e) => {
      if (e.name === 'ValidationError' || e.code === 11000) {
        e.statusCode = 400;
      }
      next(e);
    });
};

module.exports.getTable = (req, res, next) => {
  Article.find({})
    .then((data) => res.send(data))
    .catch((e) => next(e));
};
