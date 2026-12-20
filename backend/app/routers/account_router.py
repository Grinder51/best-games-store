# Импорт класса для извлечения данных из тела запроса, функции для внедрения зависимостей,
# класса для создания изолированного компонента системы маршрутизации (Sub-Router)
from fastapi import Header, Depends, APIRouter
# Импорт класса асинхронной сессии для применения в аннотации типов в заголовках обработчиков
from sqlalchemy.ext.asyncio import AsyncSession

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт функции-генератора для сессий, через которые работаем с БД (зависимость)
from db_core import get_db_session

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. схемы для проверки данных (Pydantic)
from schemas.account_schema import (
  AccountCreate, AccountLogin, AccountResponse, AccountUpdate, TokenResponse
)
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем класс, п. с. ORM-модель таблицы аккаунтов
from models.account_model import Account # жертвуем чистотой разделения слоёв ради производительности
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импорт глобального объекта класса AccountService
from services.account_service import account_service


# Создаем экземпляр роутера для эндпоинтов, связанных с аккаунтами (учётными запсями)
router = APIRouter(
    tags=['Accounts'] # название этой группы эндпоинтов в Swagger (http://127.0.0.1:8000/docs)
)


# Вспомогательная асинхронная функция-зависимость. Выполняет роль обёртки для метода get_current_user
# из сервиса account_service, предназначенного для аутентификации пользователей.
# Этой зависмости доступны все заголовки запроса через Header(), в том числе Authorization-Header.
# Гораздо правильнее было бы в запросе назвать заголовок просто Authorization,
# но тогда через Swagger нельзя будет протестировать этот эндпоинт (только через curl),
# так как Swagger зарезервированный заголовок Authorization не прикрепит к тестовому запросу. 
# Такая у Swagger особенность именно для данной моей реализации обрабоки запросов.
# Поэтому я называю заголовок Authorization-Header, т. е. делаю его кастомным,
# и таким образом я получаю возможность тестировать запросы с токенами через Swagger.
# В FastAPI аргумент authorization_header строго соответсвует заголовку Authorization-Header в запросе.
# Регистр букв не имеет значения, но нижнее подчёркивание строго соответствует символу "-".
async def get_current_user(
    authorization_header: str | None = Header(None), db_session: AsyncSession = Depends(get_db_session)
) -> Account:
    return await account_service.get_current_user(authorization_header, db_session)


# Декоратор, привязывающий POST-запрос по пути 'http://127.0.0.1:8000/api/login' к ф.-обработчику login.
# В функции используется валидация входных и выходных данных с помощью Pydantic-схем.
@router.post('/login', status_code=200) # HTTP_200_OK (код 200)
async def login(
    account_data: AccountLogin, db_session: AsyncSession = Depends(get_db_session)
) -> TokenResponse:
    return await account_service.login(account_data, db_session)


# Декоратор, привязывающий POST-запрос по пути 'http://127.0.0.1:8000/api/register' к ф. create_account.
# Всё, что находится в теле запроса автоматом попадает в переменную account_data (идентификатор не важен).
# Данные из тела запроса проходят через этапы парсинга JSON,
# валидации данных в соответствии со схемой и конвертации в объект.
# В функции используется валидация входных и выходных данных с помощью Pydantic-схем.
@router.post('/accounts', status_code=201) # HTTP_201_CREATED (код 201)
async def register(
    account_data: AccountCreate, db_session: AsyncSession = Depends(get_db_session)
) -> TokenResponse:
    return await account_service.register(account_data, db_session)


# Декоратор, привязывающий GET-запрос по пути 'http://127.0.0.1:8000/api/me' к функции get_me.
# В функции используется валидация выходных данных с помощью Pydantic-схемы.
# Эндпоинт доступен только для пользователей, которые вошли в систему (имеют JWT-токен).
@router.get('/me', status_code=200) # HTTP_200_OK (код 200)
async def get_me(current_account: Account = Depends(get_current_user)) -> AccountResponse:
    # FastAPI сам преобразует объект из Account в AccountResponse и сериализует его в JSON-строку
    return current_account


# Декоратор, привязывающий PATCH-запрос по пути 'http://127.0.0.1:8000/api/me' к функции patch_me.
# В функции используется валидация входных и выходных данных с помощью Pydantic-схем.
# Эндпоинт доступен только для пользователей, которые вошли в систему (имеют JWT-токен).
@router.patch('/me', status_code=200) # HTTP_200_OK (код 200)
async def patch_me(
    account_data: AccountUpdate,
    db_session: AsyncSession = Depends(get_db_session),
    current_account: Account = Depends(get_current_user),
) -> AccountResponse:
    # FastAPI сам преобразует объект из Account в AccountResponse и сериализует его в JSON-строку
    return await account_service.update_account(account_data, db_session, current_account)
