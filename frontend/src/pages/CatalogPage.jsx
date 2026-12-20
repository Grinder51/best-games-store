// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { Link } from 'react-router-dom'
import { useState } from 'react'

import s from './CatalogPage.module.css'  // изоляция стилей с помощью CSS Modules


// Функция возвращает массив строк-категорий для рендеринга и фильтрации
function getCategories(games) {
  const unique_categories = new Set();
  for (const game of games)
    for (const category of game.categories)
      unique_categories.add(category);
  return [...unique_categories];
}


// Набор опций опций для сортировки (массив объектов)
const SORT_OPTIONS = [
  { value: 'price-asc', text: 'по возрастанию цены', method: (a, b) => a.price - b.price },
  { value: 'price-desc', text: 'по убыванию цены', method: (a, b) => b.price - a.price },
  { value: 'title-asc', text: 'по названию от А до Я', method: (a, b) => a.title.localeCompare(b.title) },
  { value: 'title-desc', text: 'по названию от Я до А', method: (a, b) => b.title.localeCompare(a.title) },
];


export function CatalogPage( { products, cart, addToCart } ) {
  // Набор уникальных категорий игр
  const CATEGORIES = getCategories(products);

  // Строка в поле поиска (изменяет условие фильтрации списка игр)
  const [strToSearch, setStrToSearch] = useState('');

  // Множество категорий игр (множество строк)
  const [selectedCategories, setSelectedCategories] = useState(new Set());

  // Правило сортировки
  const [sortRule, setSortRule] = useState('');
  
  function handleSearch(event) {
    event.preventDefault(); // обязательная строка (запрет перезагрузки web-страницы)
    const form = event.currentTarget;                       // получение ссылки на объект формы
    const caption = form.elements.searchInput.value.trim(); // обрезка пробельных символов слева и справа
    setStrToSearch(caption);
  }

  function handleSelect(event) {
    setSortRule(event.target.value);
  }

  function toggleCategory(category) {
    const newSet = new Set(selectedCategories);
    if (newSet.delete(category) === false)
      newSet.add(category);
    setSelectedCategories(newSet);
  }

  const filteredGames = products.filter(
    (game) => { // фильтр без учёта регистра
      if (game.title.toLowerCase().includes(strToSearch.toLowerCase()) === false)
        return false;
      if (selectedCategories.size === 0)
        return true;
      for (const selectedCategory of selectedCategories)
        if (game.categories.includes(selectedCategory) === false)
          return false;
      return true; 
    }
  );

  const sortOption = SORT_OPTIONS.find(
    (option) => option.value === sortRule
  );

  const sortedGames = (sortRule === '') ? filteredGames : filteredGames.sort(sortOption.method);

  return (
    <main>

      <div className={s.panelSearchSort}>

        <form name="panel-search" className={s.panelSearch} onSubmit={handleSearch}>

          <span className={s.caption}>Поиск игры:</span>

          <input
            name="searchInput"
            type="text"
            placeholder="Введите название игры"
            className={s.fieldSearch}
            autoComplete="off"  // отключаем автозаполнение для этого поля
            required            // встроенная проверка в HTML для input type="text" (для события submit)
          />
          {/* Клик по кнопке вызывает submit */}
          <button type="submit" className={s.btnSearch}>Найти</button> 
        
        </form>

        <div className={s.selectorRule}>

          <label htmlFor="ruleList" className={s.caption}>
            Сортировать по:
          </label>

          <select
            id="ruleList"
            value={sortRule}
            onChange={handleSelect}
          >
            {/* пункт-заглушка (ставится при начальном рендере) */}
            <option value="" disabled hidden>выберите правило</option> 
            {
              SORT_OPTIONS.map(
                (rule) =>
                  <option key={rule.value} value={rule.value}>{rule.text}</option>
              )
            }
          </select>

        </div>

      </div>

      <div className={s.panelFilterCategory}>
        {
          CATEGORIES.map(
            (category) => (
              <button
                key={category}
                type="button"
                className={s.chipCategory + (selectedCategories.has(category) ? ` ${s.chipPressed}` : '')}
                onClick={ () => toggleCategory(category) }
              >
                {category}
              </button>
            )
          )
        }
      </div>

      <div className={s.panelFilterParams}>
        Панель фильтрации: по параметрам
      </div>

      <div className={s.flexContainer}>
        {
          sortedGames.map(
            (game) => (
              <div key={game.id} className={s.card}>
                <Link to={`/catalog/${game.id}`}>
                  <img
                    src={'http://127.0.0.1:8000/' + game.image_url} alt="Фото игры" className={s.cardImg} 
                  />
                </Link>
                <p className={s.cardTitle}>
                  <Link className={s.cardLink} to={`/catalog/${game.id}`}>{game.title}</Link>
                </p>
                <p className={s.cardPrice}>{game.price}</p>
                {
                  cart[game.id] // проверка наличия товара в корзине - объект-JS
                  ?
                    <Link className={s.cardBtnLink} to={'/cart'}>В корзине</Link>
                  :
                    <button className={s.cardBtn} onClick={ () => addToCart(game.id) }>
                      Добавить в корзину
                    </button>
                }
              </div>
            )
          )
        }
      </div>

    </main>
  )
}
