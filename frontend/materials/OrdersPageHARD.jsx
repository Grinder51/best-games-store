import s from './OrdersPage.module.css'  // изоляция стилей с помощью CSS Modules


export function OrdersPage( { currentUser } ) {

  console.log(currentUser);

  const orders = currentUser.orders;

  console.log('-- Рендер OrdersPage'); // для отладки (контроль рендеров)

  return (
    <div className={s.section}>

      <h1 className={s.header}>Заказы</h1>

      <details className={s.details}>

        <summary className={s.summary}>

          <div className={s.order}>

            <div className={s.title}>
              Заказ № 99999901 от 01.12.2026
            </div>

            <div className={s.delivery}>
              Доставка:
              <p>самовывоз - хранение до 07.12.2026</p>
            </div>

            <div className={s.numbers}>
              Кол-во, шт.
              <p>1</p>
            </div>

            <div className={[s.numbers, s.amount].join(' ')}>
              Сумма, руб.
              <p><b>50000</b></p>
            </div>

            <div className={s.cancel}>
              <button type="button">
                Отменить
              </button>
            </div>

          </div>

        </summary>

        <div className={s.goodsBlock}>

          <div className={s.item}>

            <div className={[s.col, s.colIndex].join(' ')}>
              № п/п
            </div>

            <div className={[s.col, s.colTitle].join(' ')}>
              Название товара
            </div>

            <div className={[s.col].join(' ')}>
              Цена, руб./шт.
            </div>

            <div className={[s.col].join(' ')}>
              Кол-во, шт.
            </div>

            <div className={[s.col].join(' ')}>
              Сумма, руб.
            </div>

          </div>

          <div className={s.item}>

            <div className={[s.col, s.colIndex, s.cell].join(' ')}>
              1
            </div>

            <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
              Каркассон: Мост и город (Carcassonne: Bridges, Castles & Bazaars)
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              3000
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              2
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              6000
            </div>

          </div>

          <div className={s.item}>

            <div className={[s.col, s.colIndex, s.cell].join(' ')}>
              2
            </div>

            <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
              Детектив: Игра о современном расследовании (Detective: A Modern Crime Board Game)
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              10000
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              10
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              100000
            </div>

          </div>

          <div className={s.item}>

            <div className={[s.col, s.colIndex, s.cell].join(' ')}>
              99
            </div>

            <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
              Властелин Колец: Странствия в Средиземье Странствия в Средиземье Странствия в Средиземье Странствия в Средиземье Странствия в Средиземье (The Lord of the Rings: Journeys in Middle-earth)
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              3000000
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              10
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              30000000
            </div>

          </div>

        </div>

      </details>


      <details className={s.details}>

        <summary className={s.summary}>

          <div className={s.order}>

            <div className={s.title}>
              Заказ № 99999901 от 01.12.2026
            </div>

            <div className={s.delivery}>
              Доставка:
              <p>курьером - 30.11.2026</p>
            </div>

            <div className={s.numbers}>
              Кол-во, шт.
              <p>99999</p>
            </div>

            <div className={[s.numbers, s.amount].join(' ')}>
              Сумма, руб.
              <p><b>50000000</b></p>
            </div>

            <div className={s.cancel}>
              <button type="button">
                Отменить
              </button>
            </div>

          </div>

        </summary>

        <div className={s.goodsBlock}>

          <div className={s.item}>

            <div className={[s.col, s.colIndex].join(' ')}>
              № п/п
            </div>

            <div className={[s.col, s.colTitle].join(' ')}>
              Название товара
            </div>

            <div className={[s.col].join(' ')}>
              Цена, руб./шт.
            </div>

            <div className={[s.col].join(' ')}>
              Кол-во, шт.
            </div>

            <div className={[s.col].join(' ')}>
              Сумма, руб.
            </div>

          </div>

          <div className={s.item}>

            <div className={[s.col, s.colIndex, s.cell].join(' ')}>
              1
            </div>

            <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
              Каркассон: Мост и город (Carcassonne: Bridges, Castles & Bazaars)
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              3000
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              2
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              6000
            </div>

          </div>

          <div className={s.item}>

            <div className={[s.col, s.colIndex, s.cell].join(' ')}>
              2
            </div>

            <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
              Детектив: Игра о современном расследовании (Detective: A Modern Crime Board Game)
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              10000
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              10
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              100000
            </div>

          </div>

          <div className={s.item}>

            <div className={[s.col, s.colIndex, s.cell].join(' ')}>
              99
            </div>

            <div className={[s.col, s.colTitle, s.cellTitle].join(' ')}>
              Властелин Колец: Странствия в Средиземье Странствия в Средиземье Странствия в Средиземье Странствия в Средиземье Странствия в Средиземье (The Lord of the Rings: Journeys in Middle-earth)
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              3000000
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              10
            </div>

            <div className={[s.col, s.cell].join(' ')}>
              30000000
            </div>

          </div>

        </div>

      </details>




    </div>
  )
}
