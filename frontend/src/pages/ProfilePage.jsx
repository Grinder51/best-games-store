import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom' 

import s from './ProfilePage.module.css'  // изоляция стилей с помощью CSS Modules


export function ProfilePage( { currentUser, tokenRef, setCurrentUser } ) {

  const [noChange, setNoChange] = useState(true); // нет изменений полях формы

  const [message, setMessage] = useState('\n\n'); // костыльная заглушка из переносов строк
  const isSuccess = message.startsWith('Вы успешно изменили свои личные данные'); // производная от message

  const navigate = useNavigate(); // получаем функцию для перехода к другому маршруту

  const timer = useRef(null); // заводим таймер

  // Удаляем таймер при досрочной смене маршрута, т. е. до автоматического перенаправления на /catalog
  useEffect(
    () => {
      return () => clearTimeout(timer.current); // выполнится только при размонтировании RegisterPage
    },
    []
  );

  function handleChange() {
    setNoChange(false);
  }

  function handleReset() {
    setNoChange(true);
    setMessage('\n\n');
  }

  // Функция-обработчик события: нажатие на кнопку "Сохранить" (отправка формы)
  async function handleSubmit(event) { // создана для инкапсуляции событийной логики в дочернем компоненте
    event.preventDefault();                   // обязательная строка (запрет перезагрузки web-страницы)
    const user = {};
    const form = event.currentTarget;         // получение ссылки на объект формы
    for (const field of form.elements) {
      const isTarget = field.tagName === 'INPUT' && field.type === 'text'
      if (isTarget === false) // отсекаем все элементы, кроме нужных нам полей ввода
        continue;
      const fieldValue = field.value.trim();  // обрезка пробельных символов слева и справа
      if (fieldValue === '') {
        setMessage(
          `Вы не можете сохранить изменения!\n` +
          `"${field.labels[0].textContent.trim().slice(0, -1)}" ` + // достаём текст из label (убираем ":")
          `не может содержать только пробельные символы.`
        );
        return;
      }
      user[field.name] = fieldValue;
    }
    let password = form.elements.password.value;
    if (password) {
      password = password.trim(); // по-сути запрет пользователю начинать и заканчивать пароль пробелом
      if (password === '') {
        setMessage(
          `Вы не можете сохранить изменения!\nПароль не может содержать только пробельные символы.`
        );
        return;
      }
      if (password !== form.elements.conf_password.value) {
        setMessage(
          `Вы не можете сохранить изменения!\nПоля "Новый пароль" и "Подтверждение пароля" не совпадают.`
        );
        return;
      }
      user.password = password;
    }
    // Запрос PATCH по адресу api/me к серверу (изменить личные данные пользователя по токену)
    let userData = null;
    try {
      const token = tokenRef.current;
      const response = await fetch(     // вместо IP-адреса 127.0.0.1 можно написать localhost
        'http://127.0.0.1:8000/api/me', // можно испортить адрес для тестирования
        {
          method: 'PATCH',
          headers: {
            'Authorization-Header': `${token['token_type']} ${token['access_token']}`,
            'Content-Type': 'application/json;charset=utf-8' // сообщаем серверу, что отправляем JSON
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
      userData = await response.json(); // преобразование JSON-строки в JS-объект
    }
    catch (error) {
      setMessage('Ошибка загрузки данных с сервера!');
      console.log("Ошибка загрузки данных:", error.message);  // дополнительное сообщение в консоли
      return;
    }
    setCurrentUser(structuredClone(userData));                // вызов родительского метода "setState"
    setMessage(
      `Вы успешно изменили свои личные данные!\n` +
      `Вы будете перенаправлены на страницу каталога в течение 3-x секунд.`
    );
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => { navigate('/catalog'); },  // переход на страницу /catalog
      3000                              // с задержкой в 3 секунды
    );
  }

  console.log('-- Рендер ProfilePage'); // для отладки (контроль рендеров)

  return (
    <div className={s.section}>

      <h1 className={s.title}>Личные данные пользователя</h1>

      <form
        className={s.form}
        onChange={handleChange}
        onReset={handleReset}
        onSubmit={handleSubmit}
        spellCheck={false}          // без проверки правописания
      > 
        <p className={s.lead}>
          Здесь вы можете изменить свои личные данные
        </p>

        <div className={s.propRow}>
          <label htmlFor="login" className={s.propLabel}>Логин:</label>
          <input
            type="text"
            id="login"
            name="login"
            placeholder="Ivan1"
            autoComplete="off"  // отключаем автозаполнение для этого поля
            required            // встроенная проверка в HTML для input type="text" (для события submit)
            className={s.propInput}
            defaultValue={currentUser.login}
            disabled={isSuccess}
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
            defaultValue={currentUser.surname}
            disabled={isSuccess}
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
            defaultValue={currentUser.name}
            disabled={isSuccess}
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
            defaultValue={currentUser.birth_date}
            disabled={isSuccess}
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
            defaultValue={currentUser.email}
            disabled={isSuccess}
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
            defaultValue={currentUser.phone}
            disabled={isSuccess}
          />
        </div>

        <div className={s.passwordBlock}>
          <p className={s.lead}>
            Изменение пароля
          </p>

          <div className={s.propRow}>
            <label htmlFor="password" className={s.propLabel}>Новый пароль:</label>
            <input
              type="password"
              id="password"
              name="password"
              className={s.propInput}
              disabled={isSuccess}
            />
          </div>

          <div className={s.propRow}>
            <label htmlFor="confPassword" className={s.propLabel}>Подтверждение пароля:</label>
            <input
              type="password"
              id="confPassword"
              name="conf_password"
              className={s.propInput}
              disabled={isSuccess}
            />
          </div>
        </div>

        <div className={s.btnBlock}>
          <button className={s.btn} disabled={noChange || isSuccess} type="submit">Сохранить</button>
          <button className={s.btn} disabled={noChange || isSuccess} type="reset">Отменить</button>
        </div>

        <p className={ s.message + (isSuccess ? ` ${s.success}` : '') }>
          {message}
        </p>
        
      </form>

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
