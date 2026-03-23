const pool = require('./db'); // используем тот же конфиг, что и в сервере
const { faker } = require('@faker-js/faker');

async function seedDatabase() {
  try {
    console.log('Начинаем заполнение базы данных...');

    // Очищаем таблицы в правильном порядке (сначала ratings, потом books и users)
    console.log('Очищаем существующие данные...');
    await pool.query('TRUNCATE TABLE ratings, books, users RESTART IDENTITY CASCADE');
    console.log('Таблицы очищены.');

    // 1. Генерируем 25 пользователей
    const users = [];
    for (let i = 0; i < 25; i++) {
      const name = faker.person.fullName();
      const email = faker.internet.email();
      const res = await pool.query(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id',
        [name, email]
      );
      users.push(res.rows[0].id);
      if ((i + 1) % 10 === 0) console.log(`Создано ${i + 1} пользователей`);
    }
    console.log(`✅ Создано 25 пользователей (ID: ${users[0]}...${users[24]})`);

    // 2. Генерируем 210 книг (чуть больше, чтобы точно было 200+)
    const genres = ['Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Romance', 'Thriller', 'Biography', 'History', 'Self-Help'];
    const books = [];
    for (let i = 0; i < 210; i++) {
      const title = faker.lorem.words(3);
      const author = faker.person.fullName();
      const description = faker.lorem.paragraphs(2);
      const genre = faker.helpers.arrayElement(genres);
      const cover_url = `https://picsum.photos/id/${100 + i}/200/300`; // заглушка
      const res = await pool.query(
        `INSERT INTO books (title, author, description, genre, cover_url)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [title, author, description, genre, cover_url]
      );
      books.push(res.rows[0].id);
      if ((i + 1) % 50 === 0) console.log(`Создано ${i + 1} книг`);
    }
    console.log(`✅ Создано ${books.length} книг`);

    // 3. Генерируем оценки для каждого пользователя (от 20 до 100 книг)
    let totalRatings = 0;
    for (const userId of users) {
      const numRatings = faker.number.int({ min: 20, max: 100 });
      // случайным образом выбираем numRatings уникальных книг
      const shuffledBooks = faker.helpers.shuffle([...books]);
      const selectedBooks = shuffledBooks.slice(0, numRatings);
      for (const bookId of selectedBooks) {
        const rating = faker.number.int({ min: 1, max: 5 });
        await pool.query(
          'INSERT INTO ratings (user_id, book_id, rating) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
          [userId, bookId, rating]
        );
        totalRatings++;
      }
      if (users.indexOf(userId) % 5 === 0) console.log(`Оценки добавлены для ${users.indexOf(userId) + 1} пользователей`);
    }
    console.log(`✅ Создано ${totalRatings} оценок`);

    console.log('Заполнение базы данных завершено успешно!');
    process.exit(0);
  } catch (err) {
    console.error('Ошибка при заполнении базы:', err);
    process.exit(1);
  }
}

seedDatabase();