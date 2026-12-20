# Импортируем инструменты для описания колонок таблиц (ForeignKey),
# типы данных для колонок (Integer, String) и функцию text
from sqlalchemy import ForeignKey, Integer, String, text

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


# Описание ORM-модели заказа для работы с соответствующей таблицей в базе данных
class Order(Base):
    # Имя таблицы в базе данных
    __tablename__ = 'orders'
    # id заказа - первичный ключ, autoincrement указан лишь для наглядности (в SQLite он автоматический)
    id:             Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    number:         Mapped[int] = mapped_column(Integer, unique=True) # все number должны быть уникальны
    date:           Mapped[str] = mapped_column(String(10))
    delivery_type:  Mapped[str] = mapped_column(String(20))
    delivery_date:  Mapped[str] = mapped_column(String(10))
    delivery_price: Mapped[int] = mapped_column(Integer)
    total_quantity: Mapped[int] = mapped_column(Integer)
    order_price:    Mapped[int] = mapped_column(Integer) # полная стоимость заказа с учётом доставки
    user_id:        Mapped[int] = mapped_column(Integer, ForeignKey('accounts.id'), index=True)
    status:         Mapped[Literal['active', 'completed', 'cancelled']] = mapped_column(
                        String(20), default='active', server_default=text("'active'")
                    )

    # Связь «один-ко-многим» с позициями заказа.
    # cascade='all, delete-orphan' — при удалении заказа его позиции удаляются автоматически.
    items: Mapped[list['OrdersItems']] = relationship(
        back_populates='order',
        cascade='all, delete-orphan',
        lazy='selectin',
    )


# Описание ORM-модели для работы с таблицей "заказы-позиции" в базе данных (связь "многие-ко-многим")
class OrdersItems(Base):
    # Имя таблицы в базе данных
    __tablename__ = 'orders_items'
    # Составной первичный ключ: часть 1 — внешний ключ на заказ
    order_id:      Mapped[int] = mapped_column(
                        Integer, ForeignKey('orders.id', ondelete='CASCADE'), primary_key=True
                   )
    # Составной первичный ключ: часть 2 — внешний ключ на товар
    product_id:    Mapped[str] = mapped_column(String(50), ForeignKey('products.id'), primary_key=True)
    product_title: Mapped[str] = mapped_column(String(300))
    product_price: Mapped[int] = mapped_column(Integer)
    quantity:      Mapped[int] = mapped_column(Integer)
    total_price:   Mapped[int] = mapped_column(Integer) # стоимость позиции заказа

    # Обратная сторона связи с заказом
    order: Mapped['Order'] = relationship(back_populates='items')
