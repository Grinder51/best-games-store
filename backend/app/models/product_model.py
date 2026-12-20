# Импортируем инструменты для описания таблиц (Table, Column, ForeignKey),
# типы данных для колонок (Integer, String, Float, Text) и функцию text
from sqlalchemy import Table, Column, ForeignKey, Float, Integer, String, Text, text

# Импортируем инструменты ORM (объектно-реляционного отображения) для работы с классами
from sqlalchemy.orm import (
    Mapped,         # иструмент аннотации типов (PEP 484) для связывания типов Python и колонок БД
    mapped_column,  # функция для детальной настройки колонки (первичный ключ, ограничения, индексы)
    relationship,   # функция для настройки связей между таблицами
)

# Импортируем Literal для ограничения допустимых значений статуса
from typing import Literal

# -- ЛОКАЛЬНЫЙ ИМПОРТ: импортируем общий базовый класс для таблиц
from db_core import Base


# Ассоциативная таблица для связи "многие-ко-многим" между товарами и категориями.
# Отдельный класс-модель не нужен: у связи нет собственных полей,
# только два внешних ключа, которые вместе образуют составной первичный ключ.
# ondelete='CASCADE' удаляет записи связи при удалении товара или категории.
products_categories = Table(
    'products_categories',
    Base.metadata,
    Column('product_id', String(50), ForeignKey('products.id', ondelete='CASCADE'), primary_key=True),
    Column('category_id', Integer, ForeignKey('categories.id', ondelete='CASCADE'), primary_key=True),
)


# Описание ORM-модели товара для работы с соответствующей таблицей в базе данных
class Product(Base):
    # Имя таблицы в базе данных
    __tablename__ = 'products'

    # id товара может содержать только строчные латинские буквы в нижнем регистре, цифры и дефисы
    id:          Mapped[str] = mapped_column(String(50), primary_key=True)  # id товара - первичный ключ
    title:       Mapped[str] = mapped_column(String(300))
    description: Mapped[str] = mapped_column(Text)          # длинный текст, поэтому Text, а не String
    price:       Mapped[int] = mapped_column(Integer)       # цена в российских рублях
    age_min:     Mapped[int] = mapped_column(Integer)       # возраст в годах
    players_min: Mapped[int] = mapped_column(Integer)
    players_max: Mapped[int] = mapped_column(Integer)
    time_min:    Mapped[int] = mapped_column(Integer)       # минимальное время на партию в минутах
    time_max:    Mapped[int] = mapped_column(Integer)       # максимальное время партии в минутах
    difficulty:  Mapped[int] = mapped_column(Integer)       # уровень сложности игры
    language:    Mapped[str] = mapped_column(String(10))
    length:      Mapped[int] = mapped_column(Integer)       # длина в мм (первое значение из dimensions)
    width:       Mapped[int] = mapped_column(Integer)       # ширина в мм (второе значение из dimensions)
    height:      Mapped[int] = mapped_column(Integer)       # высота в мм (третье значение из dimensions)
    weight:      Mapped[float] = mapped_column(Float)       # масса коробки с игрой в кг
    image_url:   Mapped[str] = mapped_column(String(100))   # для текущего проекта хватит
    status:      Mapped[Literal['active', 'hidden']] = mapped_column(
                    String(20), default='active', server_default=text("'active'"), index=True
                 )

    # Связь "многие-ко-многим" с категориями через ассоциативную таблицу.
    # lazy='selectin' заставляет SQLAlchemy подгружать категории сразу при выборке товара,
    # иначе в async-режиме обращение к product.categories вызовет MissingGreenlet
    # (ленивая подгрузка не работает без await).
    categories: Mapped[list['Category']] = relationship(
        secondary=products_categories,
        back_populates='products',
        lazy='selectin',
    )


# Описание ORM-модели категории товара для работы с соответствующей таблицей в базе данных
class Category(Base):
    # Имя таблицы в базе данных
    __tablename__ = 'categories'

    id:   Mapped[int] = mapped_column(Integer, primary_key=True)    # id категории - первичный ключ
    name: Mapped[str] = mapped_column(String(50), unique=True)      # названия категорий уникальны

    # Обратная сторона связи "многие-ко-многим" с товарами
    products: Mapped[list['Product']] = relationship(
        secondary=products_categories,
        back_populates='categories',
    )
