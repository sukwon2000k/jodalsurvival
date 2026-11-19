import {defineConfig} from 'vite';
// 그림을 번들 안에 포함하여 play.html에서도 외부 파일 요청 없이 실행합니다.
export default defineConfig({build:{assetsInlineLimit:10_000_000,chunkSizeWarningLimit:4000}});
