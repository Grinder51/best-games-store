import { useEffect, useRef, useState } from 'react'
// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { Link, useNavigate } from 'react-router-dom'

import s from './LoginPage.module.css'  // изоляция стилей с помощью CSS Modules


export function LoginPage( { redirectPage, tokenRef, setUser } ) {

  const [message, setMessage] = useState('\n'); // костыльная заглушка из переноса строки
  const isSuccess = message.startsWith('Вы успешно вошли'); // производная от состояния

  const navigate = useNavigate(); // получаем функцию для перехода к другому маршруту

  const timer = useRef(null); // заводим таймер

  // Удаляем таймер при досрочной смене маршрута, т. е. до автоматического перенаправления на /catalog
  useEffect(
    () => {
      return () => clearTimeout(timer.current); // выполнится только при размонтировании RegisterPage
    },
    []
  );

  // Функция-обработчик события: нажатие на кнопку "Войти" (отправка формы)
  async function handleSubmit(event) { // создана для инкапсуляции событийной логики в дочернем компоненте
    event.preventDefault();               // обязательная строка (запрет перезагрузки web-страницы)
    const form = event.currentTarget;                   // получение ссылки на объект формы
    const userLogin = form.elements.login.value.trim(); // обрезка пробельных символов слева и справа
    const userPassword = form.elements.password.value.trim();
    // Запрос POST по адресу api/login к серверу (войти в систему по логину и паролю)
    try {
      const response = await fetch(         // вместо IP-адреса 127.0.0.1 можно написать localhost
        'http://127.0.0.1:8000/api/login',  // можно испортить адрес для тестирования
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json;charset=utf-8' // Сообщаем серверу, что отправляем JSON
          },
          body: JSON.stringify(
            {
              login: userLogin,
              password: userPassword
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
        setMessage('Внутренняя ошибка сервера, попробуйте позже!');
        return;
      }
      if (!response.ok) { // отлавливаем все остальные плохие статусы
        setMessage('Неизвестная ошибка HTTP, см. консоль!');
        throw new Error(`Неизвестная ошибка HTTP: ${response.status}`);
      }
      tokenRef.current = await response.json(); // преобразование JSON-строки в JS-объект
      console.log(tokenRef.current);
    }
    catch (error) {
      setMessage('Ошибка загрузки данных с сервера!');
      console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
      return;
    }
    form.reset();                       // очистка всех полей формы
    await setUser();                      // вызов родительского обработчика
    setMessage('Вы успешно вошли!');
    const route = redirectPage.current;
    redirectPage.current = '/catalog';  // восстанавливаем значение стандартного редиректа
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => { navigate(route); }, // переход на страницу /catalog
      1000                        // с задержкой в 1 секундy
    );
  }
  
  console.log('-- Рендер LoginPage'); // для отладки (контроль рендеров)

  return (
    <div className={s.sectionLogin}>

      <h1 className={s.titleLogin}>Вход в личный кабинет</h1>

      <div className={s.loginFormContainer}>
      
        <form className={s.loginForm} onSubmit={handleSubmit}>

          <label htmlFor="login" className={s.labelLogin}>Логин:</label>
          <input
            type="text"
            id="login"
            name="login"
            className={s.inputLogin}
            autoComplete="off"  // отключаем автозаполнение для этого поля
            required            // встроенная проверка в HTML для input type="text" (для события submit)
          />

          <label htmlFor="password" className={s.labelLogin}>Пароль:</label>
          <input type="password" id="password" name="password" className={s.inputLogin} required />

          <button type="submit" disabled={isSuccess} className={s.btnLogin}>Войти</button>

          <p className={ s.message + (isSuccess ? ` ${s.success}` : '') }>
            {message}
          </p>
          
        </form>

        <div className={s.registerBlock}>

          <p className={s.registerCaption}>Если у вас нет логина и пароля,<br />пройдите регистрацию</p>

          <Link to="/register" className={s.registerLink}>Регистрация</Link>

        </div>

      </div>

    </div>
  )
}

// вынести логику поиска пользователя по login и вызывать функцию (то же самое в /register)
