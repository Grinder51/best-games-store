# Импортируем класс BaseModel для создания схем валидации данных (базовый класс Pydantic)
from pydantic import BaseModel
from typing import Optional # инструмент, который говорит Pydantic-у, что поле необязательное


# Класс содержит поля аккаунта, необходимые для входа пользователя в систему (Pydantic-схема).
# Служит для идентификации и последующей аутентификации пользователя (по запросу POST).
# Объекты класса не являются ответами на запросы, т. к. содержат поле password.
class AccountLogin(BaseModel):
    login:    str
    password: str


# Класс содержит поля аккаунта, необходимые для регистрации пользователя в системе (Pydantic-схема).
# Служит для создания нового аккаунта в системе (по запросу POST).
# Объекты класса не являются ответами на запросы, т. к. содержат поле password.
class AccountCreate(BaseModel):
    login:      str
    password:   str    
    surname:    str
    name:       str
    birth_date: str
    email:      str
    phone:      str


# Класс содержит поля аккаунта, используемые при обновлении личных данных пользователя (Pydantic-схема).
# Служит для редактирования полей уже существующих аккаунтов (PATCH запрос). Поле password опциональное.
# Объекты класса не являются ответами на запросы, т. к. могут содержать поле password.
class AccountUpdate(BaseModel):
    login:      str
    surname:    str
    name:       str
    birth_date: str
    email:      str
    phone:      str
    password:   Optional[str] = None


# Класс содержит данные аккаунта для отображения в личных данных пользователя (Pydantic-схема).
# Объекты класса не содержат пароль пользователя и являются ответами на запросы типа GET.
class AccountResponse(BaseModel):
    login:      str
    surname:    str
    name:       str
    birth_date: str
    email:      str
    phone:      str

    # Разрешаем Pydantic читать данные напрямую из объектов SQLAlchemy-моделей (полей ORM-моделей)
    model_config = { 'from_attributes': True }


# Класс содержит данные выданного пользователю токена (Pydantic-схема).
# Объекты класса не содержат пароль и являются ответами на запросы типа POST (вход и регистрация).
class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"  # по умолчанию тип bearer
