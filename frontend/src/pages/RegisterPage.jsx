import { useEffect, useRef, useState } from 'react'
// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { Link, useNavigate } from 'react-router-dom' 

import s from './RegisterPage.module.css'  // изоляция стилей с помощью CSS Modules


export function RegisterPage( { redirectPage, tokenRef, setUser } ) {

  const [message, setMessage] = useState('\n\n'); // костыльная заглушка из переносов строк
  const isSuccess = message.startsWith('Вы успешно зарегистрированы'); // производная от состояния

  const navigate = useNavigate(); // получаем функцию для перехода к другому маршруту

  const timer = useRef(null); // заводим таймер

  // Удаляем таймер при досрочной смене маршрута, т. е. до автоматического перенаправления на /catalog
  useEffect(
    () => {
      return () => clearTimeout(timer.current); // выполнится только при размонтировании RegisterPage
    },
    []
  );

  // Функция-обработчик события: нажатие на кнопку "Зарегистрироваться" (отправка формы)
  async function handleSubmit(event) { // создана для инкапсуляции событийной логики в дочернем компоненте
    event.preventDefault();                   // обязательная строка (запрет перезагрузки web-страницы)
    const user = {};
    const form = event.currentTarget;         // получение ссылки на объект формы
    for (const field of form.elements) {
      const isTarget = field.tagName === 'INPUT' && (field.type === 'text' || field.type === 'password')
      if (isTarget === false)                 // отсекаем все элементы, кроме нужных нам полей ввода
        continue;
      // По-сути это запрет пользователю начинать и заканчивать пароль пробелом
      const fieldValue = field.value.trim();  // обрезка пробельных символов слева и справа
      if (fieldValue === '') {
        setMessage(
          `Вы не можете быть зарегистрированы!\n` +
          `"${field.labels[0].textContent.trim().slice(0, -1)}" ` + // достаём текст из label (убираем ":")
          `не может содержать только пробельные символы.`
        );
        return;
      }
      user[field.name] = fieldValue;
    }
    if (user.password !== user.conf_password) {
      setMessage(
        `Вы не можете быть зарегистрированы!\n` +
        `Поля "Пароль" и "Подтверждение пароля" не совпадают.`
      );
      return;
    }
    delete user.conf_password; // удаляем лишнее поле conf_password (подтверждение пароля)
    // Запрос POST по адресу api/accounts к серверу (зарегистрировать нового пользователя в системе)
    try {
      const response = await fetch(           // вместо IP-адреса 127.0.0.1 можно написать localhost
        'http://127.0.0.1:8000/api/accounts', // можно испортить адрес для тестирования
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json;charset=utf-8' // Сообщаем серверу, что отправляем JSON
          },
          body: JSON.stringify(user) // засовываю в тело запроса весь объект user (в нём только нужные поля)
        }
      );
      if (response.status === 409) { // проверяем конкретный код ошибки до общей проверки response.ok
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
      tokenRef.current = await response.json(); // преобразование JSON-строки в JS-объект
    }
    catch (error) {
      setMessage('Ошибка загрузки данных с сервера!');
      console.log("Ошибка загрузки данных:", error.message); // дополнительное сообщение в консоли
      return;
    }
    form.reset();         // очистка всех полей формы
    await setUser();      // вызов родительского обработчика
    setMessage(
      `Вы успешно зарегистрированы и получили доступ к личному кабинету.\n` +
      `Вы будете направлены на страницу каталога через 3-и сек.`
    );
    const route = redirectPage.current;
    redirectPage.current = '/catalog';  // восстанавливаем значение стандартного редиректа
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => { navigate(route); },  // переход на страницу /catalog
      3000                         // с задержкой в 3 секунды
    );
  }

  console.log('-- Рендер RegisterPage'); // для отладки (контроль рендеров)

  return (
    <div className={s.sectionRegister}>

      <h1 className={s.titleRegister}>Регистрация пользователя</h1>

      <div className={s.registerFormContainer}>
      
        <form className={s.registerForm} onSubmit={handleSubmit}>

          <div className={s.propRow}>
            <label htmlFor="login" className={s.propLabel}>Логин:</label>
            <input
              type="text"
              id="login"
              name="login"
              placeholder="Ivan37"
              autoComplete="off"  // отключаем автозаполнение для этого поля
              required            // встроенная проверка в HTML для input type="text" (для события submit)
              className={s.propInput}
            />
          </div>

          <div className={s.propRow}>
            <label htmlFor="surname" className={s.propLabel}>Фамилия:</label>
            <input
              type="text"
              id="surname"
              name="surname"
              placeholder="Иванов"
              autoComplete="off"  // отключаем автозаполнение для этого поля
              required            // встроенная проверка в HTML для input type="text" (для события submit)
              className={s.propInput}
            />
          </div>

          <div className={s.propRow}>
            <label htmlFor="name" className={s.propLabel}>Имя:</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Иван"
              autoComplete="off"  // отключаем автозаполнение для этого поля
              required            // встроенная проверка в HTML для input type="text" (для события submit)
              className={s.propInput}
            />
          </div>

          <div className={s.propRow}>
            <label htmlFor="birth-date" className={s.propLabel}>Дата рождения:</label>
            <input
              type="text"
              id="birth-date"
              name="birth_date"
              placeholder="01.01.2001"
              autoComplete="off"  // отключаем автозаполнение для этого поля
              required            // встроенная проверка в HTML для input type="text" (для события submit)
              className={s.propInput}
            />
          </div>

          <div className={s.propRow}>
            <label htmlFor="email" className={s.propLabel}>Электронная почта: </label>
            <input
              type="text"
              id="email"
              name="email"
              placeholder="ivan76@mail.ru"
              autoComplete="off"  // отключаем автозаполнение для этого поля
              required            // встроенная проверка в HTML для input type="text" (для события submit)
              className={s.propInput}
            />
          </div>

          <div className={s.propRow}>
            <label htmlFor="phone" className={s.propLabel}>Контактный телефон: </label>
            <input
              type="text"
              id="phone"
              name="phone"
              placeholder="+79991002020"
              autoComplete="off"  // отключаем автозаполнение для этого поля
              required            // встроенная проверка в HTML для input type="text" (для события submit)
              className={s.propInput}
            />
          </div>

          <div className={s.passwordBlock}>
            <div className={s.propRow}>
              <label htmlFor="password" className={s.propLabel}>Пароль:</label>
              <input
                type="password"
                id="password"
                name="password"
                required
                className={s.propInput}
              />
            </div>

            <div className={s.propRow}>
              <label htmlFor="confPassword" className={s.propLabel}>Подтверждение пароля:</label>
              <input
                type="password"
                id="confPassword"
                name="conf_password"
                required
                className={s.propInput}
              />
            </div>
          </div>

          <button type="submit" disabled={isSuccess} className={s.registerBtn}>Зарегистрироваться</button>

          <p className={ s.message + (isSuccess ? ` ${s.success}` : '') }>
            {message}
          </p>
          
        </form>

        <div className={s.loginBlock}>

          <p className={s.loginCaption}>
            Если у вас уже есть учётная запись,<br />вы можете воспользоваться формой входа
          </p>

          <Link to="/login" className={s.loginLink}>Вход</Link>

        </div>

      </div>

    </div>
  )
}

/*

Логин:
Пароль:
Подтверждение пароля:

Фамилия:
Имя:
Дата рождения:
Электронная почта (Еmail):
Контактный телефон:

*/

// убрать хардкод - поля регистрации рендерить через map массива объектов
