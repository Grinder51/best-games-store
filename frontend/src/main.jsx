/*
  Если в проекте нет папки node_modules, то он работать не будет!
  Тот кто получит проект без этой папки должен выполнить в КАТАЛОГЕ ПРОЕКТА команду:
  npm install
  После этого папка node_modules, включающая необходимое для проекта содержимое, автоматически появится
  в каталоге проекта, и проект заработает.
*/

// Убираем оболочку StrictMode для отмены двойного рендеринга компонента (мешает отладке в консоли)
// import { StrictMode } from 'react'

import { createRoot } from 'react-dom/client'

// Импорт возможен только после установки библиотеки: npm install react-router-dom
import { BrowserRouter } from 'react-router-dom';

// Пока не будем использовать файл с глобальными стилями
// import './index.css'

// При использовании Vite допускается название файла указывать без расширения (для удобства перехода на TS)
import App from './App'


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
