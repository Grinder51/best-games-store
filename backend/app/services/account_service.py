from fastapi import HTTPException   # импорт класса HTTP-исключения (например, ошибка 401)
# Импорт класса асинхронной сессии для применения в аннотации типов в заголовках обработчиков
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select       # конструктор для генерации SQL-запроса SELECT
import os   # импорт стандартного модуля os (позволяет получать значения переменных окружения из ОС)

# Импортируем классы для работы со временем:
# datetime используется для получения текущего времени,
# timezone используется для указания часового пояса UTC,
# timedelta используется для вычисления срока действия JWT.
from datetime import datetime, timezone, timedelta
import jwt  # импорт библиотеки PyJWT (служит для создания и проверки JWT-токенов)

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем классы, п. с. схемы для проверки данных (Pydantic)
from schemas.account_schema import (
  AccountCreate, AccountLogin, AccountResponse, AccountUpdate, TokenResponse
)
# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем класс, п. с. ORM-модель таблицы аккаунтов
from models.account_model import Account


# Получаем секретный ключ из переменной окружения SECRET_KEY (нужен для создания и проверки подписи JWT)
SECRET_KEY = os.getenv('SECRET_KEY')
# Получаем название алгоритма из переменной окружения ALGORITHM. Этот алгоритм формирует подпись JWT-токена
# из хеша закодированной строки header.payload с включением в него SECRET_KEY.
ALGORITHM = os.getenv('ALGORITHM')
# Получаем срок жизни access-токена в минутах из переменной окружения ACCESS_TOKEN_EXPIRE_MINUTES
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv('ACCESS_TOKEN_EXPIRE_MINUTES')) # os.getenv() возвращает строку


# Сервисный класс содержит методы, реализующие аутентификацию, регистрацию и изменение данных пользователей 
class AccountService:
    # Асинхронный метод проводит процедуру аутентификации пользователя (поверка логина и пароля).
    # Метод возвращает pydantic-объект с данными JWT-токена.
    # В методе используется валидация входных и выходных данных с помощью Pydantic-схем.
    async def login(self, account_data: AccountLogin, db_session: AsyncSession) -> TokenResponse:
        existing_account = await self.get_account_by_login(account_data.login, db_session)
        if existing_account is None:
            raise HTTPException(status_code=401, detail='Логин не зарегистрирован!')
        if existing_account.password != account_data.password:
            raise HTTPException(status_code=401, detail='Неверный пароль!')
        return self._get_token_response(existing_account) # возврат основных данных пользователя и токена

    # Асинхронный метод создаёт новый аккаунт и сохраняет его в базе данных.
    # Метод возвращает pydantic-объект с данными JWT-токена.
    # В методе используется валидация входных и выходных данных с помощью Pydantic-схем.
    async def register(self, account_data: AccountCreate, db_session: AsyncSession) -> TokenResponse:
        new_account = await self.create_account(account_data, db_session)
        return self._get_token_response(new_account)

    # Асинхронный метод для получения конкретного аккаунта по его уникальному id
    async def get_account_by_id(self, user_id: int, db_session: AsyncSession) -> Account:
        # Для получения данных аккаунта применяем специальный метод get, который выдаёт запись
        # из таблицы БД по значению первичного ключа (в данном случае id) либо значение None.
        account = await db_session.get(Account, user_id)
        if account is None:
            # Делаем выброс HTTP-исключения (сессия будет всё равно закрыта через зависимость)
            raise HTTPException(status_code=401, detail='Аккаунт не найден в базе данных!')
        return account

    # Асинхронный метод для получения конкретного аккаунта по его уникальному login
    async def get_account_by_login(self, login: str, db_session: AsyncSession) -> Account | None:
        # Формируем запрос SELECT на выборку всех aккаунтов с фильтрацией по атрибуту login
        stmt = select(Account).where(Account.login == login) 
        # Выполняем запрос SELECT и получаем объект результата
        account = await db_session.execute(stmt)
        return account.scalars().first() # получаем найденную запись либо None

    # Асинхронный метод для получения конкретного аккаунта по его уникальному email
    async def get_account_by_email(self, email: str, db_session: AsyncSession) -> Account | None:
        # Формируем запрос SELECT на выборку всех aккаунтов с фильтрацией по атрибуту email
        stmt = select(Account).where(Account.email == email) 
        # Выполняем запрос SELECT и получаем объект результата
        account = await db_session.execute(stmt)
        return account.scalars().first() # получаем найденную запись либо None

    # Асинхронный метод для получения всех аккаунтов в системе (используется в seed.py)
    async def get_accounts(self, db_session: AsyncSession) -> list[Account]:
        stmt = select(Account)                    # формируем запрос SELECT на выборку всех аккаунтов
        accounts = await db_session.execute(stmt) # выполняем запрос SELECT и получаем объект результата
        return accounts.scalars().all() # получаем все найденные записи в виде массива (в т. ч. [])

    # Асинхронный метод создаёт новый аккаунт и сохраняет его в базе данных. Возвращает объект ORM.
    # В методе используется валидация входных данных с помощью Pydantic-схемы.
    async def create_account(self, account_data: AccountCreate, db_session: AsyncSession) -> Account:
        # В системе допускаются только уникальные login
        if await self.get_account_by_login(account_data.login, db_session) is not None:
            raise HTTPException(
                status_code=409,
                detail='Вы не можете быть зарегистрированы!\n' +
                    f'Пользователь с логином "{account_data.login}" уже существует.'
            )
        # В системе допускаются только уникальные email
        if await self.get_account_by_email(account_data.email, db_session) is not None:
            raise HTTPException(
                status_code=409,
                detail='Вы не можете быть зарегистрированы!\n' +
                    f'Пользователь с Email "{account_data.email}" уже существует.'
            )
        # Создаем объект модели на основе пришедших от пользователя данных (объект умышленно неполный)
        new_account = Account(
            login=account_data.login,
            password=account_data.password,
            surname=account_data.surname,
            name=account_data.name,
            birth_date=account_data.birth_date,
            email=account_data.email,
            phone=account_data.phone,
        )
        db_session.add(new_account)           # добавляем новый аккаунт в сессию
        await db_session.commit()             # внесение изменений в БД (БД сама добавляет правильный id)
        await db_session.refresh(new_account) # получаем аккаунт из БД с заполненным ей самой полем id
        return new_account

    # Асинхронный метод служит для полного или частичного обновления полей аккаунта в БД.
    # Опционально только поле password, поэтому в основном это концепция обработки PUT-запроса.
    # В методе используется валидация входных данных с помощью Pydantic-схемы.
    async def update_account(
        self, account_data: AccountUpdate, db_session: AsyncSession, current_account: Account
    ) -> Account:
        # В системе допускаются только уникальные login
        if account_data.login != current_account.login:
            if await self.get_account_by_login(account_data.login, db_session) is not None:
                raise HTTPException(
                    status_code=409,
                    detail='Вы не можете сохранить изменения!\nТакой логин уже существует!'
                )
        # В системе допускаются только уникальные email
        if account_data.email != current_account.email:
            if await self.get_account_by_email(account_data.email, db_session) is not None:
                raise HTTPException(
                    status_code=409,
                    detail='Вы не можете сохранить изменения!\nТакой email уже существует!'
                )
        current_account.login = account_data.login
        current_account.surname = account_data.surname
        current_account.name = account_data.name
        current_account.birth_date = account_data.birth_date
        current_account.email = account_data.email
        current_account.phone = account_data.phone
        if account_data.password is not None:
            current_account.password = account_data.password    
        await db_session.commit()
        # Применеие refresh обязательно, иначе будет ошибка из-за greenlet
        await db_session.refresh(current_account)
        return current_account

    # Асинхронный метод проверяет заголовок Authorization-Header в запросе и наличие аккаунта в системе.
    # В случае успеха возвращает id аккунта, в случае неудачи выбрасывается исключение.
    async def get_current_user(self, auth_header: str | None, db_session: AsyncSession) -> Account:
        payload = self._verify_auth_header(auth_header)
        user_id = int(payload['sub']) # применяю идентификатор user_id вместо id, чтобы не скрыть функцию id
        account = await self.get_account_by_id(user_id, db_session)
        return account

    # Приватный синхронный метод проверяет заголовок Authorization-Header в запросе пользователя
    def _verify_auth_header(self, auth_header: str | None) -> dict:
        if not bool(auth_header):   # auth_header может быть как пустой строкой, так и None
            raise HTTPException(status_code=401, detail='Токен не передан!')
        # header_pair состоит из типа аутентификации и строки с JWT
        header_pair = auth_header.split(' ', 1) # делим строку строго на две части по пробелу
        if len(header_pair) != 2:
            raise HTTPException(status_code=401, detail='Ошибка в схеме аутентификации!')
        auth_scheme, token = header_pair
        if auth_scheme.lower() != 'bearer':
            raise HTTPException(status_code=401, detail='Схема аутентификации должна быть Bearer!')
        try:
            # 1. Декодируем payload и проверяем поле exp (срок годности токена).
            # 2. Хешируем строку "header.payload" из token с применением SECRET_KEY по алгоритму ALGORITHM
            #    и сравниваем получившуюся подпись (signature) с signature из token.
            # В случае успеха decode возвращает payload из переданного в неё token-а.
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            print('+++ PAYLOAD:', payload)
            return payload
        except jwt.ExpiredSignatureError: # токен просрочен
            raise HTTPException(status_code=401, detail='Срок действия токена истек!')
        except jwt.InvalidTokenError:     # полученная подпись не совпадает с переданной в token-е
            raise HTTPException(status_code=401, detail='Невалидный токен!')

    # Приватный синхронный метод формирует ответ из данных JWT-токена (сам токен и его тип).
    # В методе используется валидация выходных данных с помощью Pydantic-схемы.
    def _get_token_response(self, account: Account) -> TokenResponse:
        payload = {                 # "полезная нагрузка" токена в виде python-словаря
            'sub': str(account.id), # синоним уникального идентификатора пользователя (id)
            'role': account.role,   # роль пользователя, которая определяет его права в системе
        }
        # Рассчитываем время один раз, чтобы iat и exp были синхронны
        now = datetime.now(timezone.utc)
        payload['iat'] = int(now.timestamp()) # точные секунды момента выпуска токена
        # Время истечения "срока годности" токена, после которого токен станет просроченным
        payload['exp'] = int((now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)).timestamp())
        # Кодируем header и payload, делаем подпись и формируем подписанный JWT-токен
        token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
        token_response = TokenResponse(access_token=token) # формируем объект pydantic-схемы
        return token_response


# Создаем один глобальный объект класса для импорта в соответствующий роутер (используется в эндпоинтах)
account_service = AccountService()
