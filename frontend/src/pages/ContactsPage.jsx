import s from './ContactsPage.module.css'  // изоляция стилей с помощью CSS Modules


export function ContactsPage() {
  return (
    <div className={s.sectionContacts}>

      {/* Раздел "Контакты" */}
      <h1 className={s.titleContacts}>Контакты</h1>

      <div className={s.requisites}>

        <div className={s.row}>
          <span className={s.label}>Адрес магазина</span>
          <span>г. Ярославль, ул. Трефолева, д. 24, 1-ый этаж, пом. 3</span>
        </div>

        <div className={s.row}>
          <span className={s.label}>Режим работы</span>
          <span>
            Понедельник-пятница: 10:00-22:00, обед 14:00-15:00<br />
            Суббота: 14:00-22:00, без обеда<br />
            Воскресенье: выходной
          </span>
        </div>

        <div className={s.row}>
          <span className={s.label}>Телефоны</span>
          <span>+7(987)654-32-10, (4852) 98-76-54, 12-34-56</span>
        </div>

        <div className={s.row}>
          <span className={s.label}>Электронная почта</span>
          <span>bestgames76@mail.ru</span>
        </div>

      </div>

      {/* Раздел "Как нас найти" */}
      <h2>Как нас найти</h2>
      
      <div className="">
        <img src="location-map.webp" alt="Логотип" className={s.locationImg} />
      </div>

    </div>
  )
}
