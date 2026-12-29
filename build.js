const fs=require('fs');
const SITE='https://youmeartista.com',ALL=['en','ko','vi'];
let VI=true;try{VI=JSON.parse(fs.readFileSync('data/settings.json','utf8')).show_vi!==false}catch{}
const LANGS=VI?ALL:['en','ko'];
const read=k=>{try{return JSON.parse(fs.readFileSync(`data/${k}.json`,'utf8'))}catch{return []}};
const tpl=fs.readFileSync('index.html','utf8');
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');
for(const d of ['data','media'])fs.cpSync(d,'dist/'+d,{recursive:true});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clean=s=>String(s||'').replace(/\[\/?(pink|gold|blue|green|big|small)\]/g,'').replace(/<[^>]*>/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_#>`\\]+/g,'').trim();
const slug=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9가-힣]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const HOME={en:['YouMe (유미) | youmeartista: books, data visualization, design','Official website of YouMe (유미, youmeartista): illustrated books, guided journals, data visualizations, graphic design and a blog.'],
ko:['유미 (YouMe) 작가 | youmeartista: 책, 데이터 시각화, 디자인','유미(YouMe, youmeartista)의 공식 웹사이트: 일러스트 도서, 가이드 저널, 데이터 시각화, 그래픽 디자인, 블로그.'],
vi:['YouMe (유미) | youmeartista: sách, data visualization, thiết kế','Website chính thức của YouMe (유미, youmeartista): sách minh họa, guided journal, data visualization, thiết kế đồ họa và blog.']};
const pages=[{path:'',route:'',t:HOME,body:HOME}];
const sec={books:['Books','도서','Sách'],data:['Data Visualization','데이터 시각화','Data Visualization'],design:['Design','디자인','Thiết kế'],blog:['Blog','블로그','Blog'],about:['About YouMe','YouMe 소개','Về YouMe']};
const about=read('about');
const social=read('social');
const DESC={"books": ["Illustrated books by YouMe: a bilingual Korean and English illustrated dictionary of memories, with a companion guided journal and notebooks.", "유미의 그림책: 추억을 담은 한영 이중언어 그림 사전과 함께 쓰는 가이드 저널, 노트.", "Sách minh họa của YouMe: từ điển ký ức song ngữ Hàn Anh có tranh, cùng guided journal và notebook đi kèm."], "data": ["Interactive data visualization by YouMe: data art and web projects on Van Gogh’s colors, global life expectancy, flight routes and academic research.", "유미의 인터랙티브 데이터 시각화: 반 고흐의 색채, 세계 기대수명, 항공 노선, 학술 연구를 다루는 데이터 아트 웹 프로젝트.", "Data visualization tương tác của YouMe: các dự án web và data art về màu sắc Van Gogh, tuổi thọ thế giới, đường bay và nghiên cứu học thuật."], "design": ["Graphic design portfolio of YouMe: poster design, brochure design and other 2D visual projects.", "유미의 그래픽 디자인 포트폴리오: 포스터, 브로슈어 등 2D 시각 디자인 작업.", "Portfolio thiết kế đồ họa của YouMe: thiết kế poster, brochure và các dự án thị giác 2D."], "blog": ["Blog by YouMe.", "유미의 블로그.", "Blog của YouMe."], "about": ["About YouMe (youmeartista): illustrated books, data visualization and graphic design.", "유미 소개: 그림책, 데이터 시각화, 그래픽 디자인.", "Giới thiệu về YouMe: sách minh họa, data visualization và thiết kế đồ họa."]};
const used=new Set();
for(const [r,n] of Object.entries(sec))pages.push({path:r,route:r,name:n});
for(const k of ['books','journals','notebooks','dataviz','design','blog'])read(k).forEach((o,i)=>{
 let p=`${k}/${slug(o.title_en||o.title)||i+1}`;if(used.has(p))p+='-'+(i+1);used.add(p);
 pages.push({path:p,route:`item/${k}/${i}`,o,k})});
const url=(l,p)=>SITE+'/'+[l=='en'?'':l,p].filter(Boolean).join('/')+(l=='en'&&!p?'':'/');
for(const pg of pages)for(const [j,l] of LANGS.entries()){
 const o=pg.o,x=(a,k)=>a[k+'_'+l]||a[k+'_en']||a[k]||'';
 let title,text;
 if(o){title=x(o,'title');text=clean(x(o,'desc')||o.body||[...(o.content_blocks||[]),...(o.rows||[]).flatMap(w=>w.columns||[])].map(b=>x(b,'text')).join('\n'));title+=' | youmeartista'}
 else if(pg.name){title=pg.name[j]+' | youmeartista';text=DESC[pg.route][j]}
 else{[title,text]=HOME[l]}
 const desc=(text||HOME[l][1]).replace(/\s+/g,' ').slice(0,200);
 const img=o&&([].concat(o.images||[],o.image||[])[0])||'media/cover.jpg';
 const ld=pg.route==''?{'@context':'https://schema.org','@graph':[{'@type':'WebSite',name:'youmeartista',alternateName:['YouMe','유미','YouMe Artista'],url:SITE+'/'},{'@type':'Person',name:'YouMe',alternateName:['유미','youmeartista','youme.artista'],url:SITE+'/',image:SITE+'/media/profile.png',sameAs:Object.values(social).filter(Boolean)}]}:{'@context':'https://schema.org','@type':pg.k=='books'?'Book':pg.k=='blog'?'BlogPosting':'CreativeWork',name:o?x(o,'title'):title,author:{'@type':'Person',name:'YouMe',alternateName:'유미',url:SITE+'/'},image:encodeURI(SITE+'/'+img.replace(/^\//,''))};
 const head=`<base href="/">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${encodeURI(url(l,pg.path))}">
${LANGS.map(a=>`<link rel="alternate" hreflang="${a}" href="${encodeURI(url(a,pg.path))}">`).join('\n')}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${encodeURI(url(l,pg.path))}">
<meta property="og:image" content="${encodeURI(SITE+'/'+img.replace(/^\//,''))}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
<script>window.LANG='${l}';window.ROUTE='${pg.route}'</script>`;
 const links=pg.route==''||!o?pages.filter(q=>q.o).map(q=>`<li><a href="${url(l,q.path)}">${esc(x(q.o,'title'))}</a></li>`).join(''):'';
 const pics=o?[...new Set([].concat(o.images||[],o.image||[],(o.rows||[]).flatMap(w=>(w.columns||[]).map(c=>c.image))).filter(Boolean))]:[];
 const shots=pics.map((p,n)=>`<img src="${esc(p)}" alt="${esc((x(o,'alt')||x(o,'title'))+(n?' ('+(n+1)+')':''))}" loading="lazy">`).join('');
 const main=`<h1>${esc(o?x(o,'title'):title)}</h1><p>${esc(text)}</p>${shots}${links?`<ul>${links}</ul>`:''}`;
 const html=tpl.replace('<html lang="en">',`<html lang="${l}">`).replace(/<title>[\s\S]*?<\/title>\s*/,'').replace(/<meta name="description"[^>]*>\s*/,'')
  .replace('<head>',()=>'<head>'+head).replace('<main class="w" id="main"></main>',()=>`<main class="w" id="main">${main}</main>`);
 const dir='dist/'+[l=='en'?'':l,pg.path].filter(Boolean).join('/');
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/index.html',html)}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.flatMap(p=>LANGS.map(l=>`<url><loc>${encodeURI(url(l,p.path))}</loc></url>`)).join('\n')+'\n</urlset>\n');
if(!VI){const strip=v=>Array.isArray(v)?v.map(strip):v&&typeof v=='object'?Object.fromEntries(Object.entries(v).filter(([k])=>!k.endsWith('_vi')).map(([k,a])=>[k,strip(a)])):v;
 for(const f of fs.readdirSync('dist/data'))if(f.endsWith('.json')&&f!='settings.json')fs.writeFileSync('dist/data/'+f,JSON.stringify(strip(JSON.parse(fs.readFileSync('dist/data/'+f,'utf8')))));
 fs.writeFileSync('dist/_redirects','/vi / 302\n/vi/* /:splat 302\n')}
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
for(const f of fs.readdirSync('.'))if(/^(google|naver)[\w-]*\.html$/.test(f))fs.copyFileSync(f,'dist/'+f);
console.log('pages:',pages.length*LANGS.length);
