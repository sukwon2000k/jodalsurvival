// Vite 빌드에서 스크립트와 스타일을 가져와 설치 없이 열 수 있는 HTML 하나로 묶습니다.
import fs from 'node:fs';

const output = new URL('../dist/', import.meta.url);
let html = fs.readFileSync(new URL('index.html', output), 'utf8');
const scriptTag = /<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi;
const stylesheetTag = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/gi;
const sources = [...html.matchAll(scriptTag)];

if (sources.length !== 1 || !html.includes('</body>')) {
  throw new Error('오프라인 패키징에 필요한 스크립트 또는 본문을 찾을 수 없습니다.');
}

/** dist 안의 번들 경로를 읽습니다. Vite가 붙인 앞쪽 슬래시는 제거합니다. */
function readBundle(path) {
  return fs.readFileSync(new URL(path.replace(/^\//, ''), output), 'utf8');
}

const gameScript = readBundle(sources[0][1]).replace(/<\/script/gi, '<\\/script');
html = html.replace(scriptTag, '');
html = html.replace(stylesheetTag, (_, path) =>
  `<style>${readBundle(path).replace(/<\/style/gi, '<\\/style')}</style>`
);
// 일반 인라인 스크립트는 즉시 실행되므로 React를 붙일 root가 만들어진 뒤에 배치합니다.
html = html.replace('</body>', () => `<script>${gameScript}</script></body>`);
fs.writeFileSync(new URL('play.html', output), html);
console.log('오프라인 실행본: dist/play.html');
