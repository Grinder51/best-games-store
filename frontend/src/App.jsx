import { useEffect, useRef, useState } from 'react'
// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom' 

import { AboutPage } from './pages/AboutPage.jsx'   // импорт дочернего компонента
import { CartPage } from './pages/CartPage.jsx'
import { CatalogPage } from './pages/CatalogPage.jsx'
import { ContactsPage } from './pages/ContactsPage.jsx'
import { GamePage } from './pages/GamePage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { OrdersPage } from './pages/OrdersPage.jsx'
import { ProfilePage } from './pages/ProfilePage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'
import { ScrollToTop } from './pages/ScrollToTop.jsx'

// Изоляция стилей с помощью инструмента CSS Modules.
// Сборщик проекта Vite имеет встроенную поддержку CSS Modules.
import s from './App.module.css' // s от styles (имя переменной не фиксировано и выбирается самостоятельно)


// Запрос GET по адресу api/me к серверу (получить данные пользователя по токену)
async function getUserData(token) {
  let userData = null;
  try {
    const response = await fetch(      // вместо IP-адреса 127.0.0.1 можно написать localhost
      'http://127.0.0.1:8000/api/me',  // можно испортить адрес для тестирования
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
    userData = await response.json(); // преобразование JSON-строки в JS-объект
  }
  catch (error) {
    console.log('Ошибка загрузки данных с сервера!');
    console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
  }
  return userData;
}


function App() {

  const [products, setProducts] = useState([]);

  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [currentDelivery, setCurrentDelivery] = useState(null);

  const [currentUser, setCurrentUser] = useState(null);

  const [isOpen, setIsOpen] = useState(false);

  const [cart, setCart] = useState(
    // Инициализатор-функция выполняется только один раз — при монтировании App.
    // Если передать сюда просто выражение, JSON.parse будет вызываться на каждом рендере.
    () => {
      try {
        // Если нет доступа в хранилище и там мусор (невалидный JSON), то сработает catch.
        const savedCart = localStorage.getItem('cart');
        return savedCart === null ? {} : JSON.parse(savedCart);
      } catch {
        return {}; // пустая корзина
      }
    }
  );

  const navigate = useNavigate(); // получаем функцию для перехода к другому маршруту

  const redirectPage = useRef('/catalog'); // ИЗМЕНИТЬ НАЗВАНИЕ СУФФИКС PAGE ПЛОХОЙ 

  const tokenRef = useRef(null);

  // Указатель на асинхронную функцию, извлекающую данные с помощью fetch из внешнего ресурса
  const getProducts = async () =>
    {
      try {
        const response = await fetch(           // вместо IP-адреса 127.0.0.1 можно написать localhost
          'http://127.0.0.1:8000/api/products', // можно испортить адрес для тестирования
          {method: 'GET'}                       // необязательно (метод GET используется по умолчанию)
        );
        const data = await response.json();     // преобразование JSON-строки в массив JS-объектов
        setProducts(data);
      }
      catch (error) {
        console.log('Ошибка загрузки данных из источника!');
        console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
      }
    }

  // Указатель на асинхронную функцию, извлекающую данные с помощью fetch из внешнего ресурса
  const getDeliveryOptions = async () =>
    {
      try {
        const response = await fetch(           // вместо IP-адреса 127.0.0.1 можно написать localhost
          'http://127.0.0.1:8000/api/orders/delivery', // можно испортить адрес для тестирования
          {method: 'GET'}                       // необязательно (метод GET используется по умолчанию)
        );
        const delivery_data = await response.json(); // преобразование JSON-строки в массив JS-объектов
        setDeliveryOptions(delivery_data);
        setCurrentDelivery(delivery_data[0]);
      }
      catch (error) {
        console.log('Ошибка загрузки данных из источника!');
        console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
      }
    }

  // Функция выполняет побочный эффект - извлекает данные в массив products из внешнего ресурса.
  // Функция выполняется только два раза при монтировании и демонтировании компонента (после рендеринга).
  useEffect(
    () => {
      console.log('Компонент App смонтирован');
      getProducts(); // данные извлекаются для целей web-приложения только один раз и это рационально
      getDeliveryOptions();
      return () => console.log('Компонент App демонтирован'); // функция выполняется при удалении компонента
    },
    []
  )

  // Любое изменение cart (addToCart, incCartItemQ, decCartItemQ, removeFromCart,
  // clearCart — все они вызывают setCart) приводит к записи в localStorage.
  // Ключ 'cart' — произвольный, но должен совпадать с тем, что в getItem выше.
  useEffect(
    () => { localStorage.setItem('cart', JSON.stringify(cart)); },
    [cart]
  );

  async function setUser() {
    const userData = await getUserData(tokenRef.current);
    setCurrentUser(structuredClone(userData));
  }

  function logOut() {
    closeCabMenu();
    navigate('/catalog');
    setCurrentUser(null);
  }

  function openCabMenu() {
    setIsOpen(true);
  }

  function closeCabMenu() {
    setIsOpen(false);
  }

  function addToCart(gameId) {
    if (cart[gameId])
      return;
    setCart( { ...cart, [gameId]: 1 } );
  }

  function clearCart() {
    setCart({});
  }

  function decCartItemQ(gameId) {
    setCart( { ...cart, [gameId]: cart[gameId] - 1 } );
  }

  function incCartItemQ(gameId) {
    setCart( { ...cart, [gameId]: cart[gameId] + 1 } );
  }

  function removeFromCart(gameId) {
    const newCart = { ...cart };
    delete newCart[gameId];
    setCart(newCart);
  }

  console.log('++ Рендер App'); // для отладки (контроль рендеров)

  return (
    <>
      {/* Компонент исключительно для "автоперемотки" в самый верх страницы при сменах маршрутов */}
      <ScrollToTop />

      <header>
        <div className={s.titleRow}>
          <div className={s.brand}>
            <img src="/logo.svg" alt="Логотип" className={s.logo} />
            <span className={s.title}>BestGames</span>
          </div>
          <span className={s.essence}>НАСТОЛЬНЫЕ ИГРЫ</span>
          <span className={s.phone}>тел. +7 (987) 654-32-10</span>
        </div>
        
        <nav className={s.navBar}>
          <Link to="/catalog" className={[s.link, s.linkMain].join(' ')}>Каталог</Link>
          <Link to="/about" className={[s.link, s.linkMain].join(' ')}>О нас</Link>
          <Link to="/contacts" className={[s.link, s.linkMain].join(' ')}>Контакты</Link>
          <span className={s.greeting}>{currentUser ? `Привет, ${currentUser.name}!` : ''}</span>
          { 
            currentUser
            ? 
              <div className={s.menuContainer} onMouseEnter={openCabMenu} onMouseLeave={closeCabMenu}>
                <button type="button" className={[s.link, s.linkUser, s.menuBtn].join(' ')}>
                  Личный кабинет ▼
                </button>
                {
                  isOpen && (
                    <ul className={s.dropdownMenu}>
                      <li>
                        <Link to="/profile" className={s.menuItem} onClick={closeCabMenu}>
                          Личные данные
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/orders"
                          className={[s.menuItem, s.middleItem].join(' ')}
                          onClick={closeCabMenu}
                        >
                          Заказы
                        </Link>
                      </li>
                      <li>
                        <button className={[s.menuItem, s.logoutBtn].join(' ')} onClick={logOut}>
                          Выйти
                        </button>
                      </li>
                    </ul>
                  )
                }
              </div>
            :
              <>
                <Link to="/login" className={[s.link, s.linkUser].join(' ')}>Вход</Link>
                <Link to="/register" className={[s.link, s.linkUser].join(' ')}>Регистрация</Link>
              </>
          }
          <Link to="/cart" className={[s.link, s.linkUser].join(' ')}>
            Корзина <span className={s.quantity}>{Object.keys(cart).length}</span>
          </Link>
        </nav>
      </header>

      <Routes>
        {/* Фишечка: Navigate выполняет перенаправление c "/" на "/index.html"*/}
        <Route path="/" element={<Navigate to="/catalog" replace />} />
        <Route
          path="/catalog"
          element={<CatalogPage products={products} cart={cart} addToCart={addToCart} />}
        />
        {/* Динамический маршрут. Двоеточие перед id означает, что это переменная (параметр маршрута) */}
        <Route
          path="/catalog/:id"
          element={<GamePage products={products} cart={cart} addToCart={addToCart} />}
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route
          path="/login"
          element={<LoginPage redirectPage={redirectPage} tokenRef={tokenRef} setUser={setUser} />}
        />
        <Route
          path="/register"
          element={<RegisterPage redirectPage={redirectPage} tokenRef={tokenRef} setUser={setUser}/>}
        />
        <Route
          path="/profile"  // защищённый маршрут
          element={
            currentUser    // защита маршрута
            ? <ProfilePage currentUser={currentUser} tokenRef={tokenRef} setCurrentUser={setCurrentUser} />
            : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/orders"  // защищённый маршрут
          element={
            currentUser   // защита маршрута
            ? <OrdersPage tokenRef={tokenRef} />
            : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/cart"
          element={
            <CartPage
              cart={cart}
              currentDelivery={currentDelivery}
              currentUser={currentUser}
              deliveryOptions={deliveryOptions}
              products={products}
              redirectPage={redirectPage}
              tokenRef={tokenRef}
              clearCart={clearCart}
              decCartItemQ={decCartItemQ}
              incCartItemQ={incCartItemQ}
              removeFromCart={removeFromCart}
              setCurrentDelivery={setCurrentDelivery}
            />
          }
        />
        <Route path="*" element={<h1>Страница не найдена</h1>} /> {/* ДОДЕЛАТЬ!!! */}
      </Routes>

      <footer>
        <div className={s.footer}>
          Все права жестоко защищены законом!
        </div>
      </footer>
    </>
  )
}

export default App

/*
  Сделать начальное заполнение заказами БД
  Доделать панель фильтрации и футер
  Привести в порядок весь код (расположение функций, запросы это же трындец)
  Подумать, что лучше, загружать категории из БД или вычислять по products, как сейчас

  Возможно засунуть картинку с картой проезда и другие фронтовские файлы в статические файл сервера
  Создать общую концепцию обработки ошибок, приходящих от бека
  В компонентах RegisterPage и ProfilePage рендерить массивы с input type="text"
  Сделать оптимизацию всех рендеров (useCallback, useMemo, memo)
  Всё ещё раз проверить ИИ перед отправкой преподавателю
  Сделать хеширование паролей на беке
  Переделать хранение и передачу JWT на HttpOnly Cookie
  Сделать, чтобы бекенд отдавал сборку react всего приложения
  Сделать кнопку "Очистить корзину" на странице "Корзина"
  Добавить возможность пользователю удалять свой аккаунт (просто изменяет статус в БД)
  Проверить правильность комментариев и наличие неиспользуемых функций (методов)
  Сделать "режим" администратора
  Сделать деплой (н-р, на Render)
*/
