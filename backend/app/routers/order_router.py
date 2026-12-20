# Импорт функции для внедрения зависимостей и
# класса для создания изолированного компонента системы маршрутизации (Sub-Router)
from fastapi import Depends, APIRouter
# Импорт класса асинхронной сессии для применения в аннотации типов в заголовках обработчиков
from sqlalchemy.ext.asyncio import AsyncSession

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт функции-генератора для сессий, через которые работаем с БД (зависимость)
from db_core import get_db_session

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. схемы для проверки данных (Pydantic)
from schemas.order_schema import OrderCreate, OrderResponse, DeliveryResponse
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт глобального объекта класса OrderService
from services.order_service import order_service

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем класс, п. с. ORM-модель таблицы аккаунтов
from models.account_model import Account # жертвуем чистотой разделения слоёв ради производительности
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт функции, которая проверяет JWT-токен и возвращает объект Account из БД
from routers.account_router import get_current_user # функция-зависимость


# Создаем экземпляр роутера для эндпоинтов, связанных с заказами
router = APIRouter(
    prefix='/orders',   # префикс для этой группы эндпоинтов (для сокращения их URL в "пути")
    tags=['Orders']     # тег (название) для этой группы эндпоинтов в Swagger (http://127.0.0.1:8000/docs)
)


# Декоратор, привязывающий GET-запрос по пути 'http://127.0.0.1:8000/api/orders' к функции get_orders.
# В функции используется валидация выходных данных с помощью Pydantic-схемы.
# Эндпоинт доступен только для пользователей, которые вошли в систему (имеют JWT-токен).
@router.get('/', status_code=200) # HTTP_200_OK (код 200)
async def get_orders(    
    db_session: AsyncSession = Depends(get_db_session),
    current_account: Account = Depends(get_current_user)
) -> list[OrderResponse]:
    return await order_service.get_orders(db_session, current_account.id)


# Декоратор, привязывающий POST-запрос по пути 'http://127.0.0.1:8000/api/orders' к функции create_order.
# Всё, что находится в теле запроса автоматом попадает в переменную order_data (идентификатор не важен).
# Данные из тела проходят через этапы парсинга JSON, валидации в соотв. со схемой и конвертации в объект.
# В функции используется валидация входных данных с помощью Pydantic-схемы.
# Эндпоинт доступен только для пользователей, которые вошли в систему (имеют JWT-токен).
@router.post('/', status_code=201) # HTTP_201_CREATED (код 201)
async def create_order(
    order_data: OrderCreate,
    db_session: AsyncSession = Depends(get_db_session),
    current_account: Account = Depends(get_current_user)
) -> int:
    return await order_service.create_order(order_data, db_session, current_account.id)


# Декоратор, привязывающий DELETE-запрос по пути 'http://127.0.0.1:8000/api/orders' к функции remove_order.
# Заказ не удаляется из БД, он просто меняет статус на "cancelled" и становится невидимым для пользователя.
# Эндпоинт доступен только для пользователей, которые вошли в систему (имеют JWT-токен).
@router.delete('/{number}', status_code=204) # HTTP_204_NO_CONTENT (код 204)
async def remove_order(
    number: int,
    db_session: AsyncSession = Depends(get_db_session),
    current_account: Account = Depends(get_current_user)
) -> None:
    await order_service.remove_order_by_number(number, db_session, current_account.id)


# Декоратор, привязывающий GET-запрос по пути 'http://127.0.0.1:8000/api/orders/delivery' к ф. get_delivery.
# Пример GET-запроса через утилиту curl в командной строке (запрос записывается строго в одну строку): 
# curl --include --request GET --url "http://127.0.0.1:8000/api/orders/delivery"
# Пример GET-запроса через утилиту curl в командной строке (флаги сокращены): 
# curl -i -X GET "http://127.0.0.1:8000/api/orders/delivery"
# В функции используется валидация выходных данных с помощью Pydantic-схемы.
@router.get('/delivery', status_code=200) # HTTP_200_OK (код 200)
def get_delivery() -> list[DeliveryResponse]:
    return order_service.get_delivery()
