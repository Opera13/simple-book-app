# Используем Node.js
FROM node:18-alpine

WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

RUN rm -f .env

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем исходный код
COPY . .

# Открываем порт приложения
EXPOSE 5000

# Запуск
CMD ["npm", "start"]