# Импорт класса асинхронной сессии для применения в аннотации типов в заголовке функции
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select       # конструктор для генерации SQL-запроса SELECT
from pathlib import Path # для определения месторасположения main.py
import json # импортируем встроенный модуль для работы с форматом JSON (чтение и запись файлов)

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем класс, п. с. схему для проверки данных (Pydantic)
from schemas.account_schema import AccountCreate # для использования конструктора
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт глобального объекта класса DBProjectService
from services.account_service import account_service

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. ORM-модели таблиц категорий товаров и самих товаров
from models.product_model import Category, Product


# Глобальная константа: список объектов класса AccountCreate для начального заполнения таблицы базы данных
INITIAL_ACCOUNTS = [
    AccountCreate(
        login='Ivan37',
        password='123',
        surname='Иванов',
        name='Иван',
        birth_date='01.01.2001',
        email='ivan37@mail.ru',
        phone='+79991002020',
    ),
    AccountCreate(
        login='Roman97',
        password='456',
        surname='Романов',
        name='Роман',
        birth_date='01.01.1995',
        email='romka97@mail.ru',
        phone='+78882001010',
    ),
]

# Глобальная константа: путь к папке, в которой лежит этот файл (app/).
# Вычисляем, чтобы не зависеть от cwd при открытии products.json.
# cwd — current working directory, текущая рабочая директория. Т. е. это папка, из которой запущен процесс.
BASE_DIR = Path(__file__).resolve().parent


# Функция заполняет таблицу БД 'accounts' начальными данными (аккаунтами) в случае, если она пуста
async def seed_accounts(db_session: AsyncSession) -> None:
    # Защита от дублирования данных при повторном запуске приложения
    if await account_service.get_accounts(db_session): 
        return
    for account in INITIAL_ACCOUNTS: # создаём тестовые аккаунты по одному
        await account_service.create_account(account, db_session)


# Функция заполняет таблицу БД 'products' начальными данными (товарами) в случае, если она пуста.
# Порядок важен: сначала категории (у них нет внешних ключей),
# потом товары (они ссылаются на категории через ассоциативную таблицу).
async def seed_products(db_session: AsyncSession) -> None:
    # Защита от дублирования данных при повторном запуске приложения (проверяем напрямую через SELECT)
    if (await db_session.execute(select(Product))).scalars().first() is not None: 
        return
    with open(BASE_DIR / 'products.json', encoding='utf-8') as file:
        products = json.load(file)  # читаем JSON и преобразуем его в список словарей Python
    categories = set()              # множество уникальных категорий
    for product in products:
        categories.update(product['categories']) # обновляем множесво сразу массивом значений
    categories_dict = {}    # пустой словарь вида <строка с названием категории>: <объект Category>
    # Создаём объекты Category, добавляем в сессию и формируем словарь (string: Category)
    for category in categories:
        value = Category(name=category)
        db_session.add(value)
        categories_dict[category] = value
    # Отправляем INSERT-ы в БД в рамках текущей транзакции (у объектов Category заполняются id)
    await db_session.flush()
    # Создаём товары и связываем их с категориями
    for product in products:
        db_session.add(
            Product(
                id=product['id'],
                title=product['title'],
                description=product['description'],
                # SQLAlchemy сама вставит записи в ассоциативную таблицу product_categories при commit-е
                categories=[categories_dict[category] for category in product['categories']],
                price=product['price'],
                age_min=product['age_min'],
                players_min=product['players_min'],
                players_max=product['players_max'],
                time_min=product['time_min'],
                time_max=product['time_max'],
                difficulty=product['difficulty'],
                language=product['language'],
                length=product['dimensions'][0],
                width=product['dimensions'][1],
                height=product['dimensions'][2],
                weight=product['weight'],
                image_url=product['image_url'],
            )
        )
    # Один commit на всё: либо все категории и товары попали в БД, либо ни одного (быстро и атомарно)
    await db_session.commit()
