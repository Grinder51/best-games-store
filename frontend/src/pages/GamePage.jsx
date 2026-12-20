// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom' 

import s from './GamePage.module.css'  // изоляция стилей с помощью CSS Modules


export function GamePage( { products, cart, addToCart } ) {

  const { id } = useParams(); // достаём id (параметр маршрута) из маршрута страницы игры через хук

  const game = products.find((game) => game.id === id); // ищем игру по id в массиве

  if (game === undefined)
    return <h1>Игра не найдена</h1>;

  console.log(game.photo_path);

  const difficulty_lvls = ['простые', 'средние', 'сложные'];
  const difficulty = difficulty_lvls[game.difficulty - 1];
  const categories = game.categories.join(', ');
  const langs = {'rus': 'русский', 'en': 'английский'};
  const length = game.dimensions[0];
  const width = game.dimensions[1];
  const heigth = game.dimensions[2];

  return (
    <div className={s.sectionGame}>

      <div className={s.gameInfo}>

        <img src={'http://127.0.0.1:8000/' + game.image_url} alt="Фото коробки" className={s.gamePhoto} />
        
        <div>

          <h1 className={s.gameTitle}>{game.title}</h1>
          {
            cart[id] // проверка наличия товара в корзине - объект-JS
            ?
              <Link className={s.gameBtnLink} to={'/cart'}>В корзине</Link>
            :
              <button className={s.gameBtn} onClick={ () => addToCart(id) }>Добавить в корзину</button>
          }
          <p className={s.paramPrice}>Цена: {game.price} руб.</p>
          <p className={s.param}>Рекомендуемый возраст: <b>от {game.age_min} лет</b></p>
          <p className={s.param}>Количество игроков: <b>от {game.players_min} до {game.players_max}</b></p>
          <p className={s.param}>Длительность игры: <b>от {game.time_min} до {game.time_max} минут</b></p>
          <p className={s.param}>Сложность правил: <b>{difficulty}</b></p>
          <p className={s.param}>Категории: <b>{categories}</b></p>
          <p className={s.param}>Язык настольной игры: <b>{langs[game.language]}</b></p>
          <p className={s.param}>
            Размер коробки: <b>длина - {length} мм, ширина - {width} мм, высота - {heigth} мм</b>
          </p>
          <p className={s.param}>Вес: <b>{1000 * game.weight} гр.</b></p>

        </div>

      </div>

      <p className={s.gameDescription}><strong>Описание: </strong>{game.description}</p>

    </div>
  )
}
