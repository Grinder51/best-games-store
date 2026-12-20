# Импортируем класс BaseModel для создания схем валидации данных (базовый класс Pydantic)
from pydantic import BaseModel


# Вспомогательный класс, содержащий первичные параметры позиции заказа (Pydantic-схема).
class ItemCreate(BaseModel):
    product_id: str
    quantity:   int


# Класс, содержащий первичные параметры заказа (Pydantic-схема).
# Данные объекта класса включаются в тело POST-запроса, предназначенного для создания нового заказа.
class OrderCreate(BaseModel):
    items:         list[ItemCreate] # см. выше
    delivery_type: str


# Вспом. класс, содержащий все необходимые для пользователя параметры позиции заказа (Pydantic-схема).
class ItemResponse(BaseModel):
    product_id:    str
    product_title: str
    product_price: int
    quantity:      int
    total_price:   int


# Вспом. класс, содержащий все необходимые для пользователя параметры доставки заказа (Pydantic-схема).
class DeliveryResponse(BaseModel):
    type:  str
    date:  str
    price: int


# Класс, содержащий все необходимые для пользователя параметры заказа (Pydantic-схема).
# Данные объекта класса включаются в тело ответа на GET-запрос,
# предназначенный для отображения заказов пользователя.
class OrderResponse(BaseModel):
    number:         int
    date:           str
    items:          list[ItemResponse] # см. выше
    delivery:       DeliveryResponse   # см. выше
    total_quantity: int
    order_price:    int
