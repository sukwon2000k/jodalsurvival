import fs from 'node:fs';

/** JS를 읽지 않는 공유 미리보기에서도 배포 주소와 대표 이미지가 HTML에 들어가게 합니다. */
const input=process.env.GAME_SITE_URL||process.env.URL;
if(input){
 const site=new URL(input.trim());
 if(!['http:','https:'].includes(site.protocol)||site.username||site.password){
  throw new Error('GAME_SITE_URL에는 공개 HTTP/HTTPS 주소를 넣어주세요.');
 }
 site.search='';site.hash='';
 if(!site.pathname.endsWith('/'))site.pathname+='/';
 const image=new URL('jodal-share-v090.jpg',site);
 const htmlPath=new URL('../dist/index.html',import.meta.url);
 const html=fs.readFileSync(htmlPath,'utf8');
 fs.writeFileSync(htmlPath,html
  .replaceAll('content="/jodal-share-v090.jpg"',`content="${image.href}"`)
  .replace('</head>',` <meta property="og:url" content="${site.href}"/>\n</head>`));
}
