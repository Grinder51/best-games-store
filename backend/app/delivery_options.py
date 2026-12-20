# "Шаблоны" способов доставки (массив словарей)
DELIVERY_OPTIONS = [
    {
        'type': 'self-pickup',
        'days': 7,              # кол-во дней от даты оформления заказа
        'price': 0
    },
    {
        'type': '1-day-after',
        'days': 1,
        'price': 150
    },
    {
        'type': '2-day-after',
        'days': 2,
        'price': 150
    },
    {
        'type': '3-day-after',
        'days': 3,
        'price': 150
    },
]
