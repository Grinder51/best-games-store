from fastapi import HTTPException   # импорт класса HTTP-исключения (например, ошибка 404)
# Импорт класса асинхронной сессии для применения в аннотации типов в заголовках обработчиков
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select # конструктор для генерации SQL-запроса SELECT

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. схемы для проверки данных (Pydantic)
from schemas.product_schema import ProductResponse
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем класс, п. с. ORM-модель таблицы товаров
from models.product_model import Product


# Сервисный класс, который содержит методы CRUD для сущности "Товар" в БД SQLite
class ProductService:
    # Асинхронный метод для получения всей номенклатуры товаров из БД.
    # В методе используется валидация выходных данных с помощью Pydantic-схемы.
    async def get_products(self, db_session: AsyncSession) -> list[ProductResponse]:
        stmt = select(Product)                     # формируем запрос SELECT на выборку всех товаров
        result_db = await db_session.execute(stmt) # выполняем запрос SELECT и получаем объект результата
        products_db = result_db.scalars().all() # получаем все найденные записи в виде массива (в т. ч. [])
        # Собираем список Pydantic-схем через list comprehension (короче и чуть быстрее цикла с append).
        # lazy='selectin' в Product.categories гарантирует, что категории уже подгружены (ошибок не будет).
        return [
            ProductResponse(
                id=product_db.id,
                title=product_db.title,
                description=product_db.description,
                categories=[category.name for category in product_db.categories],
                price=product_db.price,
                age_min=product_db.age_min,
                players_min=product_db.players_min,
                players_max=product_db.players_max,
                time_min=product_db.time_min,
                time_max=product_db.time_max,
                difficulty=product_db.difficulty,
                language=product_db.language,
                dimensions=[product_db.length, product_db.width, product_db.height],
                weight=product_db.weight,
                image_url=product_db.image_url,
            )
            for product_db in products_db
        ]

    # Асинхронный метод служит для получения ORM-объекта товара по id (используется в order_service.py)
    async def get_product_by_id(self, db_session: AsyncSession, id: int) -> Product:
        # Для получения данных товара применяем специальный метод get, который выдаёт запись
        # из таблицы БД по значению первичного ключа (в данном случае id) либо значение None.
        product = await db_session.get(Product, id)
        if product is None:
            # Делаем выброс HTTP-исключения (сессия будет всё равно закрыта через зависимость)
            raise HTTPException(status_code=404, detail='Товар не найден в базе данных!')
        return product


# Создаем один глобальный объект класса для импорта в соответствующий роутер (используется в эндпоинтах)
product_service = ProductService()
