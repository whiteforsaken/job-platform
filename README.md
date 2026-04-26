# Job Platform

Дипломная веб-платформа для поиска IT-вакансий и подбора специалистов.

## Стек

- Node.js
- Express
- PostgreSQL
- Sequelize ORM
- HTML
- CSS
- JavaScript

## Подготовка проекта

1. Установить зависимости:

npm ci

2. Создать файл .env на основе .env.example.

3. Проверить настройки базы данных в файле:

config/config.json

По умолчанию проект использует базу данных:

job_platform

## База данных

Создать базу данных:

npm run db:create

Применить миграции:

npm run db:migrate

Добавить начальные данные:

npm run db:seed

## Запуск

Запуск проекта:

npm start

Запуск в режиме разработки:

npm run dev

После запуска открыть:

http://localhost:3000

## Демо-администратор

После выполнения seeders доступен администратор:

email: admin@example.com
password: admin12345

## Основные страницы

/
 /login
 /register
 /vacancies
 /candidate
 /employer
 /admin

## Полезные команды

npm run db:create
npm run db:migrate
npm run db:seed
npm run db:reset
