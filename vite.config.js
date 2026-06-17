import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: [
            {
                find: '@/',
                replacement: path.resolve(process.cwd(), 'src') + '/',
            },
        ],
    },
    // @imgly/background-removal 内部使用 wasm/onnx,需要把较大资源优化加载
    optimizeDeps: {
        exclude: ['@imgly/background-removal'],
    },
    server: {
        host: true,
        port: 5173,
    },
});
