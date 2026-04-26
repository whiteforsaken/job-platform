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
- Docker

## Возможности

В системе реализованы роли:

- соискатель;
- работодатель;
- администратор.

Основные функции:

- регистрация и вход;
- просмотр вакансий;
- фильтрация вакансий;
- профиль соискателя;
- навыки соискателя;
- избранные вакансии;
- отклики на вакансии;
- профиль компании;
- создание и публикация вакансий;
- просмотр откликов работодателем;
- изменение статуса отклика;
- поиск кандидатов;
- базовая админ-панель.

## Запуск через Docker

Перед запуском должен быть установлен и запущен Docker Desktop.

Собрать и запустить контейнеры:

    docker compose up -d --build

После первого запуска применить миграции:

    docker compose exec app npm run db:migrate

Заполнить базу демонстрационными данными:

    docker compose exec app npm run db:seed

После этого проект будет доступен по адресу:

    http://localhost:3000

Проверка API:

    curl -i http://localhost:3000/api/health
    curl -i http://localhost:3000/api/vacancies

Остановка контейнеров:

    docker compose down

Остановка контейнеров с удалением Docker-базы:

    docker compose down -v

## Локальный запуск без Docker

Установить зависимости:

    npm ci

Создать файл .env на основе .env.example.

Проверить настройки базы данных в файле:

    config/config.js

Создать базу данных:

    npm run db:create

Применить миграции:

    npm run db:migrate

Добавить демонстрационные данные:

    npm run db:seed

Запустить проект:

    npm start

Запуск в режиме разработки:

    npm run dev

После запуска открыть:

    http://localhost:3000

## Демо-аккаунты

После выполнения seeders доступны следующие пользователи.

Соискатель:

    email: candidate@example.com
    password: candidate123

Работодатель:

    email: employer@example.com
    password: employer123

Администратор:

    email: admin@example.com
    password: admin12345

## Основные страницы

    /
    /login
    /register
    /vacancies
    /candidate
    /candidate/profile
    /candidate/skills
    /candidate/favorites
    /candidate/applications
    /employer
    /employer/company
    /employer/vacancies
    /employer/candidates
    /admin
    /admin/users
    /admin/vacancies

## Полезные команды

    npm run db:create
    npm run db:migrate
    npm run db:seed
    npm run db:reset

Docker-команды:

    docker compose up -d --build
    docker compose exec app npm run db:migrate
    docker compose exec app npm run db:seed
    docker compose down
    docker compose down -v