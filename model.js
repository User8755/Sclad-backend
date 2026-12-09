const mongoose = require('mongoose');

const article = new mongoose.Schema(
  {
    art: {
      type: String,
      required: true,
      unique: true,
      minlength: 1,
      maxlength: 20,
    },
    name: {
      type: String,
      required: true,
      unique: true,
      minlength: 1,
      maxlength: 500,
    },
    place: {
      type: Array,
      required: true,
    },
  },
  { versionKey: false, autoCreate: false, autoIndex: false }
);

const Article = mongoose.model('article', article);

// autoIndex отключён в схеме, поэтому индексы основной коллекции создаются здесь
Article.createIndexes().catch((e) => console.log(e));

module.exports = Article;
