import { useEffect, useState } from 'react'

import s from './OrdersPage.module.css'  // изоляция стилей с помощью CSS Modules


function getDeliveryCaption(delivery) {
  if (delivery.type === 'self-pickup')
     return `самовывоз - хранение до ${delivery.date}`;
  return `курьером - ${delivery.date}`;
}


// Запрос GET по адресу api/orders к серверу (получить заказы пользователя по токену)
async function getUserOrders(token, setOrders) {
  let userOrders = [];
  try {
    const response = await fetch(          // вместо IP-адреса 127.0.0.1 можно написать localhost
      'http://127.0.0.1:8000/api/orders',  // можно испортить адрес для тестирования
      {
        method: 'GET',
        headers: {
          'Authorization-Header': `${token['token_type']} ${token['access_token']}`
        }
      }
    );
    if (response.status === 401) { // проверяем конкретный код ошибки до общей проверки response.ok
      const data = await response.json();
      const exceptionDetail = data.detail;
      console.log(`Ошибка 401: ${exceptionDetail}`);
      return;
    }
    if (response.status === 500) { // проверяем конкретный код ошибки до общей проверки response.ok
      console.log('Внутренняя ошибка сервера, попробуйте позже!');
      return;
    }
    if (!response.ok) // отлавливаем все остальные плохие статусы
      throw new Error(`Неизвестная ошибка HTTP: ${response.status}`);
    userOrders = await response.json(); // преобразование JSON-строки в массив JS-объектов
  }
  catch (error) {
    console.log('Ошибка загрузки данных с сервера!');
    console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
  }
  setOrders(userOrders);
}


export function OrdersPage( { tokenRef } ) {

  const [orders, setOrders] = useState([]);

  const token = tokenRef.current;

  // Функция выполняет побочный эффект - извлекает данные в массив orders из внешнего ресурса.
  // Функция выполняется только два раза при монтировании и демонтировании компонента (после рендеринга).
  useEffect(
    () => {
      console.log('Компонент OrdersPage смонтирован');
      getUserOrders(token, setOrders);
      return () => console.log('Компонент OrdersPage демонтирован'); // ф. выполняется при удалении комп-та
    },
    []
  )

  async function handleCancel(number) {
    const msg = 'Вы действительно хотите отменить заказ?\nВозможно, цены на товары из заказа увеличились.';
    if (window.confirm(msg) === false)
      return;
    // Запрос DELETE по адресу api/orders/{number} к серверу (удалить заказ пользователя по номеру)
    try {
      const response = await fetch(                   // вместо IP-адреса 127.0.0.1 можно написать localhost
        `http://127.0.0.1:8000/api/orders/${number}`, // можно испортить адрес для тестирования
        {
          method: 'DELETE',
          headers: {
            'Authorization-Header': `${token['token_type']} ${token['access_token']}`
          }
        }
      );
      if (response.status === 401) { // проверяем конкретный код ошибки до общей проверки response.ok
        const data = await response.json();
        const exceptionDetail = data.detail;
        console.log(`Ошибка 401: ${exceptionDetail}`);
        return;
      }
      if (response.status === 500) { // проверяем конкретный код ошибки до общей проверки response.ok
        console.log('Внутренняя ошибка сервера, попробуйте позже!');
        return;
      }
      if (!response.ok) // отлавливаем все остальные плохие статусы
        throw new Error(`Неизвестная ошибка HTTP: ${response.status}`);
    }
    catch (error) {
      console.log('Ошибка при обмене данных с сервером!');
      console.log("Ошибка:", error.message); // дополнительное сообщение в консоли
    }
    await getUserOrders(token, setOrders);
  }

  console.log('-- Рендер OrdersPage'); // для отладки (контроль рендеров)

  return (
    <div className={s.section}>
      <h1 className={s.header}>Заказы</h1>
      {
        orders.length
        ? 
          orders.map(
            (order) => (
              <details key={order.number} className={s.details}>

                <summary className={s.summary}>
                  <div className={s.order}>

                    <div className={s.title}>
                      Заказ № {order.number} от {order.date}
                    </div>

                    <div className={s.delivery}>
                      Доставка:
                      <p>{ getDeliveryCaption(order.delivery) }</p>
                    </div>

                    <div className={s.numbers}>
                      Кол-во, шт.
                      <p>{order.total_quantity}</p>
                    </div>

                    <div className={[s.numbers, s.amount].join(' ')}>
                      Сумма, руб.
                      <p><b>{order.order_price}</b></p>
                    </div>

                    <div className={s.cancel}>
                      <button type="button" onClick={ () => handleCancel(order.number) }>
                        Отменить
                      </button>
                    </div>

                  </div>
                </summary>

                <div className={s.goodsBlock}>
                  {/* Заголовок таблицы */}
                  <div className={s.item}>
                    <div className={[s.col, s.colIndex].join(' ')}>№ п/п</div>
                    <div className={[s.col, s.colTitle].join(' ')}>Название товара</div>
                    <div className={[s.col].join(' ')}>Цена, руб./шт.</div>
                    <div className={[s.col].join(' ')}>Кол-во, шт.</div>
                    <div className={[s.col].join(' ')}>Сумма, руб.</div>
                  </div>
                  {
                    order.items.map(
                      (item, index) => (
                        <div key={item.id} className={s.item}>
                          <div className={[s.col, s.colIndex, s.cellIndex].join(' ')}>{index + 1}.</div>
                          <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
                            {item.product_title}
                          </div>
                          <div className={[s.col, s.cellNumbers].join(' ')}>{item.product_price}</div>
                          <div className={[s.col, s.cellNumbers].join(' ')}>{item.quantity}</div>
                          <div className={[s.col, s.cellNumbers].join(' ')}>{item.total_price}</div>
                        </div>
                      )
                    )
                  }
                  <div className={s.item}>
                    <div className={[s.col, s.colIndex, s.cellIndex].join(' ')}>
                      {order.items.length + 1}.
                    </div>
                    <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
                      Доставка: { getDeliveryCaption(order.delivery) }
                    </div>
                    <div className={[s.col, s.cellNumbers].join(' ')}>{order.delivery.price}</div>
                    <div className={[s.col, s.cellNumbers].join(' ')}>1</div>
                    <div className={[s.col, s.cellNumbers].join(' ')}>{order.delivery.price}</div>
                  </div>
                </div>

              </details>
            )
          )
       : 
        <p className={s.plug}>Ваш список заказов пуст</p>
      }
    </div>
  )
}
