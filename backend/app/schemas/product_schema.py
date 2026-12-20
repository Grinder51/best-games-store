# Импортируем класс BaseModel для создания схем валидации данных (базовый класс Pydantic)
# и специальную функцию Field для более детальной настройки полей схемы.
from pydantic import BaseModel, Field


# Класс содержит не только основные, но и дополнительные технические данные товара (Pydantic-схема).
# Объекты класса являются ответами на запросы типа GET, POST, PATCH.
class ProductResponse(BaseModel):
    # id товара может содержать только строчные латинские буквы в нижнем регистре, цифры и дефисы
    id:          str = Field(pattern=r"^[a-z0-9-]+$") # регулярное выражение
    title:       str
    description: str
    categories:  list[str]
    price:       int = Field(gt=0)            # строго больше нуля
    age_min:     int = Field(ge=0)          # больше или равно нулю
    players_min: int = Field(ge=1)      # больше или равно единице
    players_max: int = Field(ge=1)      # больше или равно единице
    time_min:    int = Field(gt=0)         # строго больше нуля
    time_max:    int = Field(gt=0)         # строго больше нуля
    difficulty:  int = Field(ge=1, le=3) # принимает значения на промежутке [1, 3]
    language:    str
    dimensions:  list[int] = Field(min_length=3, max_length=3) # длина массива (коллекции) равна ровно 3
    weight:      float = Field(gt=0)         # строго больше нуля
    image_url:   str

    # Разрешаем Pydantic читать данные напрямую из объектов SQLAlchemy-моделей (полей ORM-моделей)
    model_config = { 'from_attributes': True }
