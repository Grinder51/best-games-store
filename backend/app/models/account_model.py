# Импортируем типы данных для колонок в таблице и функцию text
from sqlalchemy import Integer, String, text

# Импортируем инструменты ORM (объектно-реляционного отображения) для работы с классами
from sqlalchemy.orm import (
    Mapped,         # иструмент аннотации типов (PEP 484) для связывания типов Python и колонок БД
    mapped_column   # функция для детальной настройки колонки (первичный ключ, ограничения, индексы)
)

# Импортируем Literal для ограничения допустимых значений статуса аккаунта
from typing import Literal

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем общий базовый класс для таблиц
from db_core import Base


# Описание ORM-модели аккаунта для работы с соответствующей таблицей в базе данных
class Account(Base):
    # Имя таблицы в базе данных
    __tablename__ = 'accounts'

    id:         Mapped[int] = mapped_column(Integer, primary_key=True)  # id аккаунта - первичный ключ
    login:      Mapped[str] = mapped_column(String(50), unique=True) # все login должны быть уникальны
    password:   Mapped[str] = mapped_column(String(255))
    surname:    Mapped[str] = mapped_column(String(50))
    name:       Mapped[str] = mapped_column(String(50))
    birth_date: Mapped[str] = mapped_column(String(10))
    email:      Mapped[str] = mapped_column(String(255), unique=True)
    phone:      Mapped[str] = mapped_column(String(20))
    role:       Mapped[str] = mapped_column(String(10), default="user", server_default=text("'user'"))
    status:     Mapped[Literal['active', 'deleted']] = mapped_column(
                    String(20), default='active', server_default=text("'active'")
                )
