import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const laravelOrigin = 'http://127.0.0.1:8000';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/main.tsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    server: {
        port: 5173,
        proxy: {
            '/api': { target: laravelOrigin, changeOrigin: false },
            '/sanctum': { target: laravelOrigin, changeOrigin: false },
            '/uploads': { target: laravelOrigin, changeOrigin: false },
        },
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
