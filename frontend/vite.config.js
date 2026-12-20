import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from "vite-plugin-singlefile"

export default defineConfig(
  {
    plugins: [
      react(),
      viteSingleFile(), // расширение для сборки в один файл (команда: npm run build)
    ],
    css: {
      modules: {
        // Переводит классы через дефис (.form-box в .css) в camelCase (s.formBox в .jsx)
        localsConvention: 'camelCaseOnly',
      },
    },
  }
);
