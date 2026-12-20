# Импорт функции для внедрения зависимостей и
# класса для создания изолированного компонента системы маршрутизации (Sub-Router)
from fastapi import Depends, APIRouter
# Импорт класса асинхронной сессии для применения в аннотации типов в заголовках обработчиков
from sqlalchemy.ext.asyncio import AsyncSession

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт функции-генератора для сессий, через которые работаем с БД (зависимость)
from db_core import get_db_session

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем класс, п. с. схему для проверки данных (Pydantic)
from schemas.product_schema import ProductResponse
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт глобального объекта класса ProductService
from services.product_service import product_service


# Создаем экземпляр роутера для эндпоинтов, связанных с товарами
router = APIRouter(
    prefix='/products', # префикс для этой группы эндпоинтов (для сокращения их URL в "пути")
    tags=['Products']   # тег (название) для этой группы эндпоинтов в Swagger (http://127.0.0.1:8000/docs)
)


# Декоратор, привязывающий GET-запрос по пути 'http://127.0.0.1:8000/api/products' к ф. get_products.
# Пример GET-запроса через утилиту curl в командной строке (запрос записывается строго в одну строку): 
# curl --include --request GET --url "http://127.0.0.1:8000/api/products"
# Пример GET-запроса через утилиту curl в командной строке (флаги сокращены): 
# curl -i -X GET "http://127.0.0.1:8000/api/products"
# В функции используется валидация выходных данных с помощью Pydantic-схемы.
@router.get('/', status_code=200) # HTTP_200_OK (код 200)
async def get_products(db_session: AsyncSession = Depends(get_db_session)) -> list[ProductResponse]:
    return await product_service.get_products(db_session)
