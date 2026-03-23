const express = require('express');
const cors = require('cors');
require('dotenv').config();

const booksRouter = require('./routes/books');
const usersRouter = require('./routes/users');
const ratingsRouter = require('./routes/ratings');
// const recommendationsRouter = require('./routes/recommendations');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/books', booksRouter);
app.use('/api/users', usersRouter);
app.use('/api/ratings', ratingsRouter);
// app.use('/api/recommendations', recommendationsRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});