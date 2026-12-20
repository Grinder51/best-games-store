import './CartPage.css'


export function CartPage() {
  return (
    <div className="section-cart">

      <h1 className="title-cart">Корзина</h1>

      <div className="container-cart">

        <div className="goods">


          <div className="cart-item">

            <img src="plug1.webp" alt="Фото игры" className="cart-item-img" />

            <div className="cart-item-title">
              Активити Лайфстайл (Activity Lifestyle)
            </div>

            <div className="cart-item-price">
              Цена, руб./шт.
              <p className="cart-item-numbers">2500</p>
            </div>

            <div className="cart-item-quantity">
              Кол-во, шт.
              <p className="cart-item-numbers"><b>2</b></p>
              <button type="button" className="cart-item-btn-q">&minus;</button>
              <button type="button" className="cart-item-btn-q">+</button>
            </div>

            <div className="cart-item-summary">
              Сумма, руб.
              <p className="cart-item-numbers"><b>5000</b></p>
              <button type="button" className="cart-item-btn-del">Удалить</button>
            </div>

          </div>


          <div className="cart-item">

            <img src="plug2.webp" alt="Фото игры" className="cart-item-img" />

            <div className="cart-item-title">
              Каркассон: Мост и город (Carcassonne: Bridges, Castles & Bazaars)
            </div>

            <div className="cart-item-price">
              Цена, руб./шт.
              <p className="cart-item-numbers">400</p>
            </div>

            <div className="cart-item-quantity">
              Кол-во, шт.
              <p className="cart-item-numbers"><b>12</b></p>
              <button type="button" className="cart-item-btn-q">&minus;</button>
              <button type="button" className="cart-item-btn-q">+</button>
            </div>

            <div className="cart-item-summary">
              Сумма, руб.
              <p className="cart-item-numbers"><b>4800</b></p>
              <button type="button" className="cart-item-btn-del">Удалить</button>
            </div>

          </div>


          <div className="cart-item">

            <img src="plug3.webp" alt="Фото игры" className="cart-item-img" />

            <div className="cart-item-title">
              Детектив: Игра о современном расследовании (Detective: A Modern Crime Board Game)
            </div>

            <div className="cart-item-price">
              Цена, руб./шт.
              <p className="cart-item-numbers">7200</p>
            </div>

            <div className="cart-item-quantity">
              Кол-во, шт.
              <p className="cart-item-numbers"><b>1</b></p>
              <button type="button" className="cart-item-btn-q">&minus;</button>
              <button type="button" className="cart-item-btn-q">+</button>
            </div>

            <div className="cart-item-summary">
              Сумма, руб.
              <p className="cart-item-numbers"><b>7200</b></p>
              <button type="button" className="cart-item-btn-del">Удалить</button>
            </div>

          </div>


          <div className="cart-item">

            <img src="plug3.webp" alt="Фото игры" className="cart-item-img" />

            <div className="cart-item-title">
              Детектив: Игра о современном расследовании (Detective: A Modern Crime Board Game)
            </div>

            <div className="cart-item-price">
              Цена, руб./шт.
              <p className="cart-item-numbers">15000</p>
            </div>

            <div className="cart-item-quantity">
              Кол-во, шт.
              <p className="cart-item-numbers"><b>2</b></p>
              <button type="button" className="cart-item-btn-q">&minus;</button>
              <button type="button" className="cart-item-btn-q">+</button>
            </div>

            <div className="cart-item-summary">
              Сумма, руб.
              <p className="cart-item-numbers"><b>30000</b></p>
              <button type="button" className="cart-item-btn-del">Удалить</button>
            </div>

          </div>


          <div className="cart-item">

            <img src="plug3.webp" alt="Фото игры" className="cart-item-img" />

            <div className="cart-item-title">
              Детектив: Игра о современном расследовании (Detective: A Modern Crime Board Game)
            </div>

            <div className="cart-item-price">
              Цена, руб./шт.
              <p className="cart-item-numbers">500</p>
            </div>

            <div className="cart-item-quantity">
              Кол-во, шт.
              <p className="cart-item-numbers"><b>1</b></p>
              <button type="button" className="cart-item-btn-q">&minus;</button>
              <button type="button" className="cart-item-btn-q">+</button>
            </div>

            <div className="cart-item-summary">
              Сумма, руб.
              <p className="cart-item-numbers"><b>500</b></p>
              <button type="button" className="cart-item-btn-del">Удалить</button>
            </div>

          </div>


        </div>

        <div className="cart-summary">

          <h2 className="cart-summary-title">Заказ</h2>

          <div className="cart-summary-goods">
            <div>Товары (18 шт.):</div>
            <div><b>47500 руб.</b></div>
          </div>

          <div className="cart-summary-delivery">

            <h3 className="cart-summary-delivery-title">Доставка:</h3>

            <div className="cart-summary-delivery-option">
              <div className="cart-summary-delivery-radio">
                  <input id="self" type="radio" value="self-pickup" name="delivery" defaultChecked />
                  <label htmlFor="self">самовывоз</label>
              </div>
              <div>0 руб.</div>
            </div>

            <div className="cart-summary-delivery-option">
              <div className="cart-summary-delivery-radio">
                  <input id="1-day" type="radio" value="1-day-after" name="delivery" />
                  <label htmlFor="1-day">курьером 20.11.2026</label>
              </div>
              <div>150 руб.</div>
            </div>

            <div className="cart-summary-delivery-option">
              <div className="cart-summary-delivery-radio">
                  <input id="2-day" type="radio" value="2-day-after" name="delivery" />
                  <label htmlFor="2-day">курьером 21.11.2026</label>
              </div>
              <div>150 руб.</div>
            </div>

            <div className="cart-summary-delivery-option">
              <div className="cart-summary-delivery-radio">
                  <input id="3-day" type="radio" value="3-day-after" name="delivery" />
                  <label htmlFor="3-day">курьером 22.11.2026</label>
              </div>
              <div>150 руб.</div>
            </div>

          </div>

          <div className="cart-summary-goods-total">
            <div>Итого:</div>
            <div>47500 руб.</div>
          </div>

          <div className="cart-summary-btn-block">
            <button type="button" className="cart-summary-btn">Оформить заказ</button>
          </div>

        </div>


      </div>

    </div>
  )
}
