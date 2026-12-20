from sqlalchemy.ext.asyncio import (
    create_async_engine, # асинхр. ф-я для создания асинхронного движка БД и управления пулом подключений
    async_sessionmaker   # асинхр. ф-я для создания класса-фабрики, с помощью которого создаются сессии
)
# Импорт функции для создания базового класса, от которого наследуются классы для таблиц
from sqlalchemy.orm import declarative_base


# Определение константы строки подключения к локальной реляционной файл-ориентированной СУБД SQLite
DATABASE_URL = 'sqlite+aiosqlite:///./database.db'

# Создание экземпляра асинхронного движка базы данных для управления пулом соединений (Connection Pool).
# "Точка входа" в БД, управляет подключениями (Connection Pool)
async_engine = create_async_engine(DATABASE_URL) 

# Создание класса фабрики асинхронных сессий,
# с ее помощью мы будем открывать сеансы связи с базой данных, т. е. сессии.
AsyncSessionLocal = async_sessionmaker(bind=async_engine) # есть привязка к движку

# Создание базового класса, от которого будут наследоваться все наши ORM-классы, представляющие таблицы
Base = declarative_base()

# Создаем асинхронную функцию-генератор (функция-зависимость) для сессий
async def get_db_session():
    db_session = AsyncSessionLocal()
    try:
        yield db_session
    except Exception:
        await db_session.rollback() # откат изменений до commit
        raise
    finally:
        await db_session.close()
