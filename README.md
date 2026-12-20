# BestGames
Учебный проект интернет-магазина настольных игр: каталог, краткие сведения об организации, корзина, авторизация, заказы

## Стек
Бэкенд: FastAPI, SQLAlchemy 2.0 (async), SQLite, Pydantic, PyJWT
Фронтенд: React, Vite, react-router-dom, CSS Modules

## Запуск
Бэкенд (из папки backend):
    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn main:app --app-dir app --reload

Сервер: http://127.0.0.1:8000, Swagger: http://127.0.0.1:8000/docs

Фронтенд (из папки frontend):
    npm install
    npm run dev

Сайт: http://localhost:5173

## Переменные окружения (.env в backend/app)
SECRET_KEY — ключ подписи JWT
ALGORITHM — алгоритм (HS256)
ACCESS_TOKEN_EXPIRE_MINUTES — срок жизни токена

## API
Префикс — /api.
GET /products — список товаров
POST /accounts — регистрация
POST /login — вход
GET /me — данные текущего пользователя
PATCH /me — обновление данных
GET /delivery — справочник доставки
GET /orders — заказы пользователя
POST /orders — создать заказ
DELETE /orders/{number} — отменить заказ

Авторизация: JWT в заголовке Authorization-Header: Bearer <token>
