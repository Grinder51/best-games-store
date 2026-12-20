import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';


export function ScrollToTop() {

  const { pathname } = useLocation();

  useEffect(
    () => {
      window.scrollTo(0, 0);
    },
    [pathname]  // cрабатывает каждый раз при смене адреса страницы
  );

  return null;  // компонент ничего не рендерит разметку
}
