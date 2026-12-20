from fastapi import HTTPException   # импорт класса HTTP-исключения (например, ошибка 404)
# Импорт класса асинхронной сессии для применения в аннотации типов в заголовках обработчиков
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select # конструктор для генерации SQL-запроса SELECT
import random # модуль random содержит методы для генерации случайного числа
# Импортируем класс date для получения текущей даты и тип timedelta для вычисления даты доставки
from datetime import date, timedelta

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. схемы для проверки данных (Pydantic)
from schemas.order_schema import OrderCreate, ItemResponse, DeliveryResponse, OrderResponse
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. ORM-модели таблицы заказов и таблицы "заказы-позиции"
from models.order_model import Order, OrdersItems
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт глобальной константы (массив обычных словарей python)
from delivery_options import DELIVERY_OPTIONS

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт глобального объекта класса ProductService
from services.product_service import product_service


# Сервисный класс, который содержит методы CRUD для сущностью "Заказ" в БД SQLite
class OrderService:
    # Асинхронный метод для получения конкретного заказа по его уникальному публичному номеру number
    async def get_order_by_number(self, number: int, db_session: AsyncSession) -> Order:
        # Формируем запрос SELECT на выборку всех заказов с фильтрацией по атрибуту number
        stmt = select(Order).where(Order.number == number)
        result_db = await db_session.execute(stmt) # выполняем запрос SELECT и получаем объект результата
        order_db = result_db.scalars().first()     # получаем найденную запись из объекта результата
        if order_db is None:
            # Делаем выброс HTTP-исключения (сессия будет всё равно закрыта через зависимость)
            raise HTTPException(status_code=404, detail='Заказ не найден в базе данных!')
        return order_db

    # Асинхронный метод для получения всех заказов текущего пользователя из БД.
    # В методе используется валидация выходных данных с помощью Pydantic-схемы.
    async def get_orders(self, db_session: AsyncSession, user_id: int) -> list[OrderResponse]:
        stmt = select(Order).where(Order.user_id == user_id, Order.status != 'cancelled') # запрос SELECT
        result_db = await db_session.execute(stmt) # выполняем запрос SELECT и получаем объект результата
        orders_db = result_db.scalars().all() # получаем все найденные записи в виде массива (в т. ч. [])
        # Собираем список Pydantic-схем через list comprehension (короче и чуть быстрее цикла с append).
        return [
            OrderResponse(
                number=order_db.number,
                date=order_db.date,
                items=[
                    ItemResponse(
                        product_id=item.product_id,
                        product_title=item.product_title,
                        product_price=item.product_price,
                        quantity=item.quantity,
                        total_price=item.total_price,
                    )
                    for item in order_db.items
                ],
                delivery=DeliveryResponse(
                    type=order_db.delivery_type,
                    date=order_db.delivery_date,
                    price=order_db.delivery_price
                ),
                total_quantity=order_db.total_quantity,
                order_price=order_db.order_price,
            )
            for order_db in orders_db
        ]

    # Асинхронный метод для создания нового заказа и сохранения его в базе данных.
    # В методе используется валидация входных данных с помощью Pydantic-схемы.
    async def create_order(self, order_data: OrderCreate, db_session: AsyncSession, user_id: int) -> int:
        # Находим нужный словарь-доставку по виду доставки
        delivery_type = order_data.delivery_type
        delivery = None
        for option in DELIVERY_OPTIONS:
            if option['type'] == delivery_type:
                delivery = option
                break
        # Считаем общее кол-во товаров и сумму цен всех позиций в заказе
        total_quantity = 0
        order_price = 0
        items = []
        for item in order_data.items:
            total_quantity += item.quantity
            product = await product_service.get_product_by_id(db_session, item.product_id)
            total_price = product.price * item.quantity
            order_price += total_price
            items.append(
                OrdersItems(
                    product_id=product.id,
                    product_title=product.title,
                    product_price=product.price,
                    quantity=item.quantity,
                    total_price=total_price,
                )
            )
        # Генерируем случайное число (с проверкой на дублирование в БД)
        number = await self._generate_order_number(db_session)
        # Создаем объект модели на основе пришедших от клиента данных (объект умышленно неполный)
        new_order = Order(
            number=number,
            date=date.today().strftime('%d.%m.%Y'),               # сегодняшняя дата по формату ДД.ММ.ГГГГ
            delivery_type=delivery_type,
            delivery_date=self._get_delivery_date(delivery['days']),
            delivery_price=delivery['price'],
            total_quantity=total_quantity,
            order_price=order_price + delivery['price'],
            user_id=user_id,
            items=items,
        )
        db_session.add(new_order) # добавляем новый заказ в сессию
        await db_session.commit() # внесение изменений в БД (БД сама добавляет правильный id и status)
        return number

    # Вспомогательный асинхронный метод для генерации случайного публичного номера заказа
    async def _generate_order_number(self, db_session: AsyncSession) -> int:
        while True:
            # Случайное целое в диапазоне от 10 000 000 до 99 999 999 включительно
            number = random.randint(10_000_000, 99_999_999)
            # Проверяем, нет ли уже заказа с таким номером в таблице orders
            stmt = select(Order).where(Order.number == number) # формируем запрос SELECT
            # Выполняем запрос SELECT и получаем объект результата
            result_db = await db_session.execute(stmt) 
            existing_number = result_db.scalars().first() # получаем первую найденную запись либо None
            if existing_number is None:    
                return number

    # Асинхронный метод служит для изменения статуса заказа на "cancelled" (поиск заказа по публ. number)
    async def remove_order_by_number(self, number: int, db_session: AsyncSession, user_id: int) -> None:
        order_db = await self.get_order_by_number(number, db_session)
        if order_db.status != 'active':
            raise HTTPException(status_code=409, detail='Нельзя отменить выполненный заказ!')
        if order_db.user_id != user_id:
            # Делаем выброс HTTP-исключения (по сути это обман пользователя, чтобы не выдать чужой заказ)
            raise HTTPException(status_code=404, detail='Заказ не найден в базе данных!')
        order_db.status = 'cancelled'
        await db_session.commit()   # внесение изменений в БД

    # Метод для преобразования массива словарей DELIVERY_OPTIONS в массив объектов OrderResponseDelivery
    def get_delivery(self) -> list[DeliveryResponse]:
        return [
            DeliveryResponse(
                type=option['type'],
                date=self._get_delivery_date(option['days']),
                price=option['price'],
            )
            for option in DELIVERY_OPTIONS
        ]

    # Вспомогательный метод для получения даты доставки по кол-ву дней с даты заказы (текущей даты)
    def _get_delivery_date(self, days_number) -> str:
        return (date.today() + timedelta(days=days_number)).strftime('%d.%m.%Y')
    

# Создаем один глобальный объект класса для импорта в соответствующий роутер (используется в эндпоинтах)
order_service = OrderService()
