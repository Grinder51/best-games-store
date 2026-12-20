import { useEffect, useRef, useState } from 'react'
// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { Link, useNavigate } from 'react-router-dom'

import s from './CartPage.module.css'  // изоляция стилей с помощью CSS Modules


function getDeliveryCaption(delivery) {
  if (delivery.type === 'self-pickup')
    return `самовывоз (до ${delivery.date})`;
  return `курьером - ${delivery.date}`;
}


export function CartPage(
  { 
    cart, currentDelivery, currentUser, deliveryOptions, products, redirectPage, tokenRef,
    clearCart, decCartItemQ, incCartItemQ, removeFromCart, setCurrentDelivery
  }
) {
  const [message, setMessage] = useState('\n\n\n'); // костыльная заглушка из переносов строк
  const isSuccess = message.startsWith('Вы успешно оформили заказ'); // производная от состояния

  const navigate = useNavigate(); // получаем функцию для перехода к другому маршруту

  const timer = useRef(null); // заводим таймер

  // Флаг для очистки корзины при демонаже страницы CartPage с оформленным заказом
  // (нужен, если пользователь сваил со страницы не дождавшись редиректа по таймеру)
  const isOrderPlaced = useRef(false); 

  // Удаляем таймер при досрочной смене маршрута, т. е. до автоматического перенаправления на /orders
  useEffect(
    () => {
      return () => { // выполнится только при размонтировании CartPage
        clearTimeout(timer.current);
        if (isOrderPlaced.current) {              // очистка корзины происходит, только если заказ оформлен
          setCurrentDelivery(deliveryOptions[0]); // восстанавливаем первую позицию доставки по умолчанию
          clearCart();
        }
      }
    },
    []
  );

  const orderItems = []; // массив позиций заказа для отправки на сервер в теле запроса POST

  const order = {
    items: [],
    totalQuantity: 0,
    totalAmount: 0, // общая сумма заказа с учётом доставки
  }

  for (const id in cart) {
    const game = products.find((game) => String(game.id) === id);
    if (game === undefined)
      continue;
    const price = game.price;
    const quantity = cart[id];
    const totalPrice = price * quantity;
    order.totalAmount += totalPrice;
    order.totalQuantity += quantity;
    const cartItem = {
      id: id,
      imageURL: 'http://127.0.0.1:8000/' + game.image_url,
      title: game.title,
      price: price,
      quantity: quantity,
      totalPrice: totalPrice,
    };
    order.items.push(cartItem);
    orderItems.push( { product_id: id, quantity: quantity } ); // заполняем массив позиций для отправки
  }

  const totalAmountWithoutDelivery = order.totalAmount;

  // Ставим оператор нулевого слияния для защиты от первичного рендера (когда currentDelivery ещё null)
  order.totalAmount += currentDelivery?.price ?? 0;

  function selectDelivery(event) {
    setCurrentDelivery(deliveryOptions[event.target.value]);
  }

  async function placeOrder() {
    if (currentUser === null) {
      setMessage(
        `Вы не можете оформить заказ без авторизации!\n` +
        `Пожалуйста, войдите или зарегистрируйтесь.\n` +
        `Вы будете направлены на страницу входа через 5 сек.`
      );
      redirectPage.current = '/cart';  // устанавливаем переход в корзину после входа или регистрации 
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => { navigate('/login'); }, // переход на страницу /login
        5000                           // с задержкой в 5 секунд
      );
      return;
    }
    if (window.confirm('Вы действительно хотите оформить заказ?') === false)
      return;
    // Запрос POST по адресу api/orders к серверу (записать новый активный заказ в БД)
    let order_number = 0; // номер заказа (ответ на данный запрос POST)
    try {
      const token = tokenRef.current;
      const response = await fetch(         // вместо IP-адреса 127.0.0.1 можно написать localhost
        'http://127.0.0.1:8000/api/orders', // можно испортить адрес для тестирования
        {
          method: 'POST',
          headers: {
            'Authorization-Header': `${token['token_type']} ${token['access_token']}`,
            'Content-Type': 'application/json;charset=utf-8' // cообщаем серверу, что отправляем JSON
          },
          body: JSON.stringify(
            {
              items: orderItems,
              delivery_type: currentDelivery.type,
            }
          )
        }
      );
      if (response.status === 401) { // проверяем конкретный код ошибки до общей проверки response.ok
        const data = await response.json();
        const exceptionDetail = data.detail;
        setMessage(exceptionDetail);
        return;
      }
      if (response.status === 500) { // проверяем конкретный код ошибки до общей проверки response.ok
        setMessage('Внутренняя ошибка сервера!\nПопробуйте позже.');
        return;
      }
      if (!response.ok) { // отлавливаем все остальные плохие статусы
        setMessage('Неизвестная ошибка HTTP, см. консоль!');
        throw new Error(`Неизвестная ошибка HTTP: ${response.status}`);
      }
      order_number = await response.json(); // получаем номер созданного заказа
    }
    catch (error) {
      setMessage('Ошибка загрузки данных с сервера!');
      console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
      return;
    }
    setMessage(
      `Вы успешно оформили заказ! Номер заказа: ${order_number}\n` +
      `Вы будете направлены на страницу заказов через 3 сек.\n\n`
    );
    isOrderPlaced.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => { navigate('/orders'); }, // переход на страницу /orders
      3000                            // с задержкой в 3 секунды
    );
  }

  console.log('-- Рендер CartPage'); // для отладки (контроль рендеров)

  return (
    <div className={s.sectionCart}>
      <h1 className={s.titleCart}>Корзина</h1>
      {
        order.items.length
        ? 
          <div className={s.containerCart}>

            <div className={s.goods}>
              {
                order.items.map(
                  (item) => (
                    <div key={item.id} className={s.cartItem}>

                      <Link to={`/catalog/${item.id}`}>
                        <img
                          src={item.imageURL}
                          alt="Фото игры"
                          className={s.cartItemImg}
                        />
                      </Link>

                      <div className={s.cartItemTitle}>
                        <Link className={s.cartItemLink} to={`/catalog/${item.id}`}>{item.title}</Link>
                      </div>

                      <div className={s.cartItemPrice}>
                        Цена, руб./шт.
                        <p className={s.cartItemNumbers}>{item.price}</p>
                      </div>

                      <div className={s.cartItemQuantity}>
                        Кол-во, шт.
                        <p className={s.cartItemNumbers}><b>{item.quantity}</b></p>
                        <button
                          className={s.cartItemBtnQ}
                          disabled = { item.quantity < 2 || isSuccess }
                          type="button"
                          onClick = { () => decCartItemQ(item.id) }
                        >
                          &minus;
                        </button>
                        <button
                          className={s.cartItemBtnQ}
                          disabled = {isSuccess}
                          type="button"
                          onClick = { () => incCartItemQ(item.id) }
                        >
                          +
                        </button>
                      </div>

                      <div className={s.cartItemSummary}>
                        Сумма, руб.
                        <p className={s.cartItemNumbers}><b>{item.totalPrice}</b></p>
                        <button
                          className={s.cartItemBtnDel}
                          disabled = {isSuccess}
                          type="button"
                          onClick={ () => removeFromCart(item.id) }>
                          Удалить
                        </button>
                      </div>

                    </div>
                  )
                )
              }
            </div>

            <div className={s.cartSummary}>

              <h2 className={s.cartSummaryTitle}>Заказ</h2>

              <div className={s.cartSummaryGoods}>
                <div>Товары ({order.totalQuantity} шт.):</div>
                <div><b>{totalAmountWithoutDelivery} руб.</b></div>
              </div>

              <div className={s.cartSummaryDelivery}>
                <h3 className={s.cartSummaryDeliveryTitle}>Доставка:</h3>
                {
                  deliveryOptions.map(
                    (option, index) => (
                      <div key={option.type} className={s.cartSummaryDeliveryOption}>

                        <div className={s.cartSummaryDeliveryRadio}>

                          <input
                            id={option.type}
                            checked = { option.type === currentDelivery.type }
                            disabled = {isSuccess}
                            name="delivery_group"
                            type="radio"
                            value={index}
                            onChange = { selectDelivery }
                          />

                          <label className={isSuccess ? `${s.notActive}` : ''} htmlFor={option.type}>
                            { getDeliveryCaption(option) }
                          </label>

                        </div>
                        
                        <div className={isSuccess ? `${s.notActive}` : ''}>
                          { option.price } руб.
                        </div>

                      </div>
                    )
                  )
                }
              </div>

              <div className={s.cartSummaryGoodsTotal}>
                <div>Итого:</div>
                <div>{order.totalAmount} руб.</div>
              </div>

              <div className={s.cartSummaryBtnBlock}>
                <button
                  className={s.cartSummaryBtn} disabled={isSuccess} type="button" onClick={placeOrder}
                >
                  Оформить заказ
                </button>
              </div>

              <p className={ s.message + (isSuccess ? ` ${s.success}` : '') }>
                {message}
              </p>

            </div>

          </div>
       : 
        <p className={s.plug}>Ваша корзина пуста</p>
      }
    </div>
  )
}
