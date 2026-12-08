'use strict';
(() => {
  const C=window.MV_CONTENT, S=window.MVSearch;
  const main=document.querySelector('#main');
  let catalog={works:[],authors:[]}, works=[], authorMap=new Map(), lastRoute='', readerSize=1.19;
  const scrollPositions=new Map();
  const icons={
    play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
    external:'<path d="M6 18 18 6M6 6h12v12"/>',
    home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
    book:'<path d="M12 5v16M12 5C9 2 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-2-10 1Z"/>',
    feather:'<path d="M4 21 18 7M7 17C-1 9 11 1 21 3c1 10-6 22-14 14Z"/><path d="m10 14 7 1M13 11l1-6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    project:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    send:'<path d="m21 3-7 18-4-8-8-4Z"/><path d="m10 13 11-10"/>',
    search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    down:'<path d="m5 9 7 7 7-7"/>',
    filters:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
    share:'<path d="M12 16V3m-4 4 4-4 4 4M5 11v10h14V11"/>',
    video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 6 3-6 3Z"/>',
    photo:'<rect x="3" y="3" width="18" height="18" rx="1"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-5 4 3 4-6 4 5"/>',
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/>',
    plus:'<path d="M12 4v16M4 12h16"/>',
    minus:'<path d="M4 12h16"/>'
  };
  const icon=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.book}</svg>`;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl=value=>{try{const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)?esc(u.href):'#';}catch{return '#';}};
  const url=(path,params={})=>'#/'+path+(Object.keys(params).length?'?'+new URLSearchParams(Object.entries(params).filter(([,v])=>v)): '');
  const authorFor=name=>authorMap.get(S.normalize(name));
  const authorForWork=w=>Object.hasOwn(w,'authorId')?catalog.authors.find(a=>a.id===w.authorId):authorFor(w.author);
  const authorName=w=>w.author||'Autoria não informada';
  const bioText=a=>String(a.bio||'').trim();
  const snippet=(text,max=155)=>{let t=String(text||'').trim();return t.length>max?t.slice(0,max).replace(/\s+\S*$/,'')+'…':t;};
  const paragraphs=text=>String(text||'').split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  const navItems=[['','Início','Apresentação','home'],['acervo','Acervo','Pesquisa e leitura','book'],['biografias','Biografias','Autores','feather'],['historia','Conheça o berço da poesia','São José do Egito','sun'],['projeto','Projeto','Quem somos','project'],['external','Enviar obra','Participe','send']];
  function navigation(active){return `<div class="cordel-nav">${navItems.map((n,i)=>`<a class="cordel" style="--tilt:${[-2,1.5,-1.5,2,-1,1.7][i]}deg" href="${n[0]==='external'?C.forms:url(n[0])}" ${n[0]==='external'?'target="_blank" rel="noopener noreferrer" aria-label="Enviar obra, abre formulário em nova aba"':''} ${active===n[0]?'aria-current="page"':''}>${icon(n[3])}<strong>${n[1]}</strong><small>${n[2]}</small></a>`).join('')}</div>`;}
  function shell(active){
    document.querySelector('#header').innerHTML=`<div class="container header-inner"><a class="brand" href="#/" aria-label="Memória Versada, início"><img src="assets/logo.webp" width="915" height="714" alt="Memória Versada"></a><nav aria-label="Navegação principal">${navigation(active)}</nav><div class="mobile-actions"><a class="icon-button" href="#/acervo" aria-label="Buscar no acervo">${icon('search')}</a><button class="icon-button" data-action="menu" aria-label="Abrir menu">${icon('menu')}</button></div></div>`;
    document.querySelector('#mobile-nav').innerHTML=[['','Início','home'],['acervo','Acervo','book'],['biografias','Biografias','feather'],['historia','Berço da poesia','sun']].map(n=>`<a href="${url(n[0])}" ${active===n[0]?'aria-current="page"':''}>${icon(n[2])}<span>${n[1]}</span></a>`).join('')+`<button data-action="menu" aria-label="Abrir todas as seções" ${active==='projeto'?'aria-current="page"':''}>${icon('menu')}<span>Menu</span></button>`;
    document.querySelector('#menu-dialog').innerHTML=`<header><h2 id="menu-title">Menu do acervo</h2><button class="icon-button close-dialog" data-action="close-menu" aria-label="Fechar menu">${icon('close')}</button></header>${navigation(active)}`;
    document.querySelector('#footer').innerHTML=`<div class="site-footer"><div class="container"><div class="footer-top"><div><a href="#/" class="footer-brand">Memória Versada</a><p class="muted">Acervo literário de<br>São José do Egito · Pernambuco</p></div><div><h3>Explore o acervo</h3><p><a href="#/acervo">Obras</a> · <a href="#/biografias">Biografias</a></p><p><a href="#/historia">Conheça o berço da poesia</a></p></div><div><h3>Envio de obras</h3><p><a href="${C.forms}" target="_blank" rel="noopener noreferrer">Envie sua obra</a> · <a href="#/projeto">Conheça o projeto</a></p><p><a href="${C.instagram}" target="_blank" rel="noopener noreferrer">@memoria.versada_</a></p></div></div><div class="partners" aria-label="Instituições do projeto"><span class="ete">ETE Professora<br>Célia Siqueira</span><img src="assets/institucional/facepe.png" alt="FACEPE" loading="lazy"><img src="assets/institucional/secretaria-cultura.png" alt="Secretaria de Cultura, Turismo e Esporte" loading="lazy"><img src="assets/institucional/prefeitura-sje.png" alt="Prefeitura de São José do Egito" loading="lazy"></div><div class="footer-bottom"><span>Acervo cultural de acesso gratuito e sem fins financeiros.</span></div></div></div>`;
  }
  function searchForm(value='',id='search'){return `<form class="search-form ${id==='catalog-search'?'catalog-search':''}" data-search-form autocomplete="off" role="search" aria-label="Pesquisa de obras">${icon('search')}<label class="sr-only" for="${id}">Pesquisar título, autor ou palavra</label><input id="${id}" name="q" type="search" value="${esc(value)}" placeholder="Título, autor ou palavra…" aria-controls="${id}-suggestions" aria-expanded="false"><button class="search-submit" type="submit">Buscar</button><div class="suggestions" id="${id}-suggestions" hidden></div></form>`;}
  function workCard(w,i=0,match=null){const a=authorForWork(w);return `<article class="work-card reveal stagger-${i%3}"><span class="work-kind">${esc(w.genre||'Poema')}</span><h3><a class="feature-link" href="${url('obra/'+w.id)}">${esc(w.title||'Sem título')}</a></h3><p class="author">${a?`<a class="author-link" href="${url('autor/'+a.id)}">${esc(authorName(w))}</a>`:esc(authorName(w))}</p><p class="excerpt">${esc(snippet(w.text,170))}</p>${match?.related?'<p class="approx">Termo relacionado</p>':match?.approximate?'<p class="approx">Grafia semelhante</p>':''}<div class="card-bottom"><span>${esc(w.tags?.[0]||'Produção autoral')}</span>${icon('book')}</div></article>`;}
  function featuredWorks(){const names=new Set();const picks=[];for(const w of works){if(w.title!=='Sem título'&&w.text&&w.text.length>80&&!names.has(w.author)){picks.push(w);names.add(w.author);}if(picks.length===3)break;}return picks.length?picks:works.slice(0,3);}
  function contribute(){return `<section class="contribute container"><div><h2>Envie uma obra para o acervo</h2><p>Preencha o formulário com a obra e as informações de autoria para revisão da equipe.</p></div><a class="button" href="${C.forms}" target="_blank" rel="noopener noreferrer">${icon('send')}Enviar obra</a></section>`;}
  function home(){
    const authors=catalog.authors.filter(a=>bioText(a).length>45).slice(0,3);
    return `<section class="hero container"><div class="hero-copy reveal"><span class="eyebrow">Acervo digital · São José do Egito</span><h1>Poesia de <span>São José do Egito.</span></h1><p class="intro">Leia as obras, consulte as biografias e conheça os registros da cidade reunidos neste acervo.</p>${searchForm()}<div class="search-hint"><span>Comece por um tema:</span>${['Saudade','Natureza','Amor'].map(t=>`<a href="${url('acervo',{q:t})}">${t}</a>`).join('')}</div></div><div class="hero-visual reveal stagger-2">${icon('sun','hero-sun')}<img class="hero-photo" src="assets/cidade-1.webp" alt="Passagem com fachadas coloridas, versos nas paredes e uma igreja ao fundo" width="447" height="447" fetchpriority="high"><figure class="hero-small"><img src="assets/cidade-2.webp" alt="Escultura de uma figura com instrumento de cordas na cidade" width="783" height="391"><figcaption>Escultura com instrumento de cordas.</figcaption></figure><span class="hero-caption">São José do Egito, Sertão do Pajeú.</span></div></section><div class="container stat-line"><p>Disponível para consulta</p><div class="numbers"><span><strong>${works.length}</strong>obras no acervo</span><span><strong>${catalog.authors.length}</strong>biografias</span></div></div><section class="section container home-works"><div class="section-head"><div><h2>Obras do acervo</h2></div><a class="text-link" href="#/acervo">Explorar o acervo</a></div><div class="work-grid">${featuredWorks().map((w,i)=>workCard(w,i)).join('')}</div></section><section class="home-authors section"><div class="container"><div class="section-head"><div><h2>Biografias dos autores</h2></div><a class="text-link" href="#/biografias">Todas as biografias</a></div><div class="author-list">${authors.map(a=>`<a class="author-row" href="${url('autor/'+a.id)}"><h3>${esc(a.name)}</h3><p>${esc(snippet(bioText(a),175))}</p><span class="round-glyph">${icon('plus')}</span></a>`).join('')}</div></div></section><section class="section container city-feature"><img src="assets/cidade-5.webp" alt="Fachada da Prefeitura Municipal" width="1444" height="1089" loading="lazy"><div><span class="eyebrow">São José do Egito</span><h2>Conheça o berço da poesia.</h2><p>Consulte a história da cidade e as fotografias de suas ruas, monumentos e edifícios.</p><a class="button secondary" href="#/historia">Conhecer a cidade</a></div></section>${contribute()}`;
  }
  function selectFilter(name,label,values,selected){return `<label>${label}<span class="select-wrap"><select name="${name}" aria-label="${label}"><option value="">${name==='author'?'Todos os autores':name==='city'?'Todas as cidades':name==='genre'?'Todos os gêneros':'Todas as palavras-chave'}</option>${values.map(v=>`<option ${v===selected?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('')}</select>${icon('down')}</span></label>`;}
  const unique=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  function catalogPage(p){
    const filters={q:p.get('q')||'',genre:p.get('genre')||'',city:p.get('city')||'',author:p.get('author')||'',tag:p.get('tag')||''};
    const sort=p.get('sort')||'relevance';let found=S.search(works,filters);
    if(sort==='title')found.sort((a,b)=>a.work.title.localeCompare(b.work.title,'pt-BR'));
    if(sort==='author')found.sort((a,b)=>authorName(a.work).localeCompare(authorName(b.work),'pt-BR')||a.work.title.localeCompare(b.work.title,'pt-BR'));
    const totalPages=Math.max(1,Math.ceil(found.length/12));const page=Math.min(totalPages,Math.max(1,Number(p.get('page'))||1));
    const active=Object.entries(filters).filter(([,v])=>v);
    const pageUrl=n=>url('acervo',{...Object.fromEntries(p),page:n>1?n:''});
    const approx=found.filter(x=>x.match.approximate).length;const related=found.filter(x=>x.match.related).length;
    return `<div class="container"><header class="page-heading reveal"><h1>Acervo de obras</h1><p>Pesquise por título, autor ou trecho. Combine os filtros para refinar os resultados.</p></header><section class="catalog-toolbar" aria-label="Pesquisa e filtros">${searchForm(filters.q,'catalog-search')}<button class="filter-toggle" data-action="filters" aria-expanded="false" aria-controls="filter-fields">${icon('filters')}Filtros${active.filter(([k])=>k!=='q').length?' ('+active.filter(([k])=>k!=='q').length+')':''}${icon('down')}</button><div id="filter-fields" class="filter-grid">${selectFilter('genre','Gênero',unique(works.map(w=>w.genre)),filters.genre)}${selectFilter('city','Cidade vinculada',unique(works.map(w=>w.city)),filters.city)}${selectFilter('author','Autor',unique(works.map(w=>w.author)),filters.author)}${selectFilter('tag','Palavra-chave',unique(works.flatMap(w=>w.tags||[])),filters.tag)}</div>${active.length?`<div class="active-filters">${active.map(([k,v])=>`<button class="chip" data-remove-filter="${k}" aria-label="Remover filtro ${esc(v)}">${esc(v)}${icon('close')}</button>`).join('')}<a class="clear-filters" href="#/acervo">Limpar tudo</a></div>`:''}</section><div class="catalog-info"><div><p role="status"><strong>${found.length}</strong> ${found.length===1?'obra encontrada':'obras encontradas'}${filters.q?' para “'+esc(filters.q)+'”':''}</p>${related?`<p class="approx">${related} ${related===1?'obra encontrada':'obras encontradas'} por termos relacionados.</p>`:''}${approx?`<p class="approx">${approx} ${approx===1?'resultado inclui':'resultados incluem'} termos semelhantes.</p>`:''}</div><div class="sort-wrap"><label for="sort">Ordenar</label><select id="sort" class="sort-select" aria-label="Ordenar resultados">${[['relevance','Relevância'],['title','Título: A a Z'],['author','Autor: A a Z']].map(([v,l])=>`<option value="${v}" ${v===sort?'selected':''}>${l}</option>`).join('')}</select></div></div>${found.length?`<div class="work-grid">${found.slice((page-1)*12,page*12).map((x,i)=>workCard(x.work,i,x.match)).join('')}</div><nav class="pagination" aria-label="Páginas dos resultados">${page>1?`<a class="button secondary" href="${pageUrl(page-1)}">Anterior</a>`:''}${Array.from({length:totalPages},(_,i)=>i+1).filter(n=>n===1||n===totalPages||Math.abs(n-page)<=1).map((n,i,a)=>`${i&&n-a[i-1]>1?'<span>…</span>':''}<a class="page-btn" href="${pageUrl(n)}" aria-label="Página ${n}" ${n===page?'aria-current="page"':''}>${n}</a>`).join('')}${page<totalPages?`<a class="button secondary" href="${pageUrl(page+1)}">Próxima</a>`:''}</nav>`:`<div class="empty"><h2>Não encontramos essa combinação.</h2><p>Tente outra palavra, parte do nome de um autor ou retire um dos filtros.</p><a class="button secondary" href="#/acervo">Ver todas as obras</a></div>`}</div>`;
  }
  function breadcrumb(items){return `<nav class="breadcrumb" aria-label="Você está em"><a href="#/">Início</a>${items.map(([title,link])=>`${icon('chevron')}${link?`<a href="${link}">${esc(title)}</a>`:`<span aria-current="page">${esc(title)}</span>`}`).join('')}</nav>`;}
  function workPage(id){const w=works.find(x=>x.id===id);if(!w)return notFound();const a=authorForWork(w);let back='#/acervo';try{back=sessionStorage.getItem('mv-last-catalog')||back;}catch{}
    return `<div class="container"><div class="page-heading">${breadcrumb([['Acervo',back],[w.title||'Sem título',null]])}</div><div class="reader-layout"><article class="reader-paper reveal"><span class="eyebrow">${esc(w.genre||'Poema')}</span><h1>${esc(w.title||'Sem título')}</h1>${a?`<a class="reader-author" href="${url('autor/'+a.id)}">${esc(authorName(w))}</a>`:`<p class="reader-author">${esc(authorName(w))}</p>`}<div class="reader-tools" aria-label="Opções de leitura"><button data-action="smaller" aria-label="Diminuir tamanho do texto">A−</button><button data-action="larger" aria-label="Aumentar tamanho do texto">A+</button><button data-action="share">${icon('share')}Compartilhar</button><button data-action="print">${icon('project')}Imprimir</button></div><div class="poem" style="--reader-size:${readerSize}rem">${esc(w.text)}</div><p class="poem-signature">${esc(authorName(w))}</p></article><aside class="reader-sidebar"><section><h2>Sobre esta obra</h2>${w.city?`<p>${esc(w.city)}</p>`:''}<div class="tag-list">${(w.tags||[]).map(t=>`<a href="${url('acervo',{tag:t})}">${esc(t)}</a>`).join('')}</div>${w.sourceUrl?`<a class="text-link" href="${safeUrl(w.sourceUrl)}" target="_blank" rel="noopener noreferrer">Consultar documento original</a>`:''}</section>${a?`<section><h2>Sobre ${esc(a.name)}</h2><p>${esc(snippet(bioText(a),230))}</p><a class="text-link" href="${url('autor/'+a.id)}">Ler biografia</a></section>`:''}<section><h2>Mais opções</h2><p><a class="text-link" href="${url('acervo',{author:w.author})}">Mais obras deste autor</a></p><p><a class="text-link" href="${C.forms}" target="_blank" rel="noopener noreferrer">Sugerir uma correção</a></p></section><a class="button secondary" href="${esc(back)}">Voltar aos resultados</a></aside></div></div>`;
  }
  function authorsPage(p){const q=p.get('q')||'';const order=p.get('order')==='za'?'za':'az';const list=catalog.authors.filter(a=>{const query=S.normalize(q);return [a.name,...(a.aliases||[])].some(name=>{const n=S.normalize(name);return !query||n.includes(query)||query.split(' ').every(t=>n.split(' ').some(x=>x.includes(t)||(t.length>3&&S.distance(x,t)<=1)));});}).sort((a,b)=>(order==='za'?-1:1)*a.name.localeCompare(b.name,'pt-BR'));return `<div class="container"><header class="page-heading reveal"><h1>Biografias</h1><p>Consulte a trajetória dos autores. Busque pelo nome ou altere a ordem alfabética.</p></header><form class="search-form" data-author-search role="search" aria-label="Pesquisar biografias">${icon('search')}<label class="sr-only" for="author-query">Nome do autor</label><input id="author-query" name="q" type="search" value="${esc(q)}" placeholder="Procure pelo nome do autor"><button class="search-submit">Buscar</button></form><div class="catalog-info"><p role="status">${list.length} ${list.length===1?'biografia':'biografias'}</p>${q?`<a class="text-link" href="${url('biografias',{order})}">Limpar busca</a>`:''}<div class="sort-wrap"><label for="author-sort">Ordenar por nome</label><select id="author-sort" class="sort-select" aria-label="Ordenar biografias por nome"><option value="az" ${order==='az'?'selected':''}>Nome: A a Z</option><option value="za" ${order==='za'?'selected':''}>Nome: Z a A</option></select></div></div><div class="author-directory">${list.map(a=>`<article class="author-entry"><h2><a class="feature-link" href="${url('autor/'+a.id)}">${esc(a.name)}</a></h2><p>${esc(snippet(bioText(a),240))}</p><div class="entry-bottom"><span>Ler biografia</span>${icon('plus')}</div></article>`).join('')}</div>${!list.length?'<div class="empty"><h2>Nenhuma biografia encontrada.</h2><p>Tente buscar por parte do nome.</p></div>':''}</div>`;}
  function authorPage(id){const a=catalog.authors.find(x=>x.id===id);if(!a)return notFound();const authored=works.filter(w=>authorForWork(w)?.id===a.id);return `<div class="container"><header class="page-heading">${breadcrumb([['Biografias','#/biografias'],[a.name,null]])}<span class="eyebrow">Biografia</span><h1>${esc(a.name)}</h1></header><article class="bio-page reveal"><div class="bio-text">${esc(bioText(a))}</div>${a.sourceUrl?`<p class="source"><a class="text-link" href="${safeUrl(a.sourceUrl)}" target="_blank" rel="noopener noreferrer">Consultar biografia original</a></p>`:''}${(a.additionalBioSources||[]).map(link=>`<p class="source"><a class="text-link" href="${safeUrl(link)}" target="_blank" rel="noopener noreferrer">Consultar outra biografia de ${esc(a.name)}</a></p>`).join('')}</article><section class="section"><div class="section-head"><h2>Obras no acervo</h2>${authored.length>3?`<a class="text-link" href="${url('acervo',{author:authored[0].author})}">Ver todas</a>`:''}</div>${authored.length?`<div class="work-grid">${authored.slice(0,6).map((w,i)=>workCard(w,i)).join('')}</div>`:`<p class="muted">Explore outras leituras da cidade no <a class="text-link" href="#/acervo">acervo</a>.</p>`}</section></div>`;}
  const gallery=[...C.archivePhotos,...C.photos];
  function archiveCredit(){
    const source=C.archiveSource;
    return `<p class="archive-credit">Imagens do vídeo <a href="${safeUrl(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a>, do canal ${esc(source.channel)}.</p>`;
  }
  function cityPhotoCredit(p){
    if(!p.source)return '';
    return `<p class="archive-credit">Fonte: <a href="${safeUrl(p.source.url)}" target="_blank" rel="noopener noreferrer">${esc(p.source.label)}</a></p>`;
  }
  function photoGrid(items,start){
    return `<div class="photo-grid">${items.map((p,i)=>`
      <figure class="photo-card reveal">
        <button data-photo="${start+i}" aria-label="Ampliar fotografia: ${esc(p.title)}">
          <img src="assets/${p.file}" alt="${esc(p.caption)}" loading="lazy"${p.frame?` style="--frame-width:${10000/p.frame}%"`:''}>
        </button>
        <figcaption><h3>${esc(p.title)}</h3><p>${esc(p.caption)}</p>${cityPhotoCredit(p)}</figcaption>
      </figure>`).join('')}</div>`;
  }
  function photoGallery(){
    return `<section class="archive-block"><h2>Fotografias históricas</h2>${archiveCredit()}${photoGrid(C.archivePhotos,0)}</section>
      <section class="city-block"><h2>Ruas e monumentos</h2>${photoGrid(C.photos,C.archivePhotos.length)}</section>`;
  }
  function videoList(){
    return `<section class="video-list"><h2>Vídeos históricos</h2>${C.videos.map(v=>`
      <a class="video-item reveal" href="${safeUrl(v.url)}" target="_blank" rel="noopener noreferrer">
        <span class="video-play">${icon('play')}</span>
        <span class="video-info"><strong>${esc(v.title)}</strong>${v.channel?`<span>${esc(v.channel)}</span>`:''}</span>
        <span class="video-watch">Assistir no ${esc(v.platform)}${icon('external')}<span class="sr-only"> (abre em nova aba)</span></span>
      </a>`).join('')}</section>`;
  }
  function showPhoto(index){
    const p=gallery[index],d=document.querySelector('#photo-dialog');
    if(!p)return;
    if(!d.open){
      d.innerHTML=`<div class="photo-controls">
        <button class="icon-button" data-action="previous-photo" aria-label="Fotografia anterior">${icon('chevron')}</button>
        <span aria-live="polite"></span>
        <button class="icon-button" data-action="next-photo" aria-label="Próxima fotografia">${icon('chevron')}</button>
        <button class="icon-button" data-action="close-photo" aria-label="Fechar fotografia" autofocus>${icon('close')}</button>
      </div><div class="photo-detail"></div>`;
    }
    d.dataset.index=index;
    d.querySelector('[aria-live]').textContent=`${index+1} de ${gallery.length}`;
    d.querySelector('.photo-detail').innerHTML=`<div class="photo-view"${p.frame?` style="--frame-width:${10000/p.frame}%"`:''}><img src="assets/${p.file}" alt="${esc(p.caption)}"></div>
      <h2>${esc(p.title)}</h2><p>${esc(p.caption)}</p>${index<C.archivePhotos.length?archiveCredit():cityPhotoCredit(p)}`;
    if(!d.open)d.showModal();
    d.scrollTop=0;
  }
  function stepPhoto(delta){
    const index=Number(document.querySelector('#photo-dialog').dataset.index);
    showPhoto((index+delta+gallery.length)%gallery.length);
  }
  document.querySelector('#photo-dialog').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      stepPhoto(e.key==='ArrowLeft'?-1:1);
    }
  });
  function historyPage(p){const tab=['historia','fotografias','videos'].includes(p.get('aba'))?p.get('aba'):'historia';return `<div class="container"><header class="page-heading history-heading reveal"><div><span class="eyebrow">São José do Egito · Pernambuco</span><h1>Conheça o berço da poesia.</h1><p>História de São José do Egito e registros de suas ruas, monumentos e edifícios.</p></div><img src="assets/cidade-2.webp" width="783" height="391" alt="Escultura com instrumento de cordas em uma rua de São José do Egito"></header><nav class="subnav" aria-label="Registros da cidade">${[['historia','História da cidade'],['fotografias','Fotografias'],['videos','Vídeos']].map(([v,l])=>`<a href="${url('historia',{aba:v})}" ${v===tab?'aria-current="page"':''}>${l}</a>`).join('')}</nav><div id="history-panel">${tab==='historia'?`<div class="history-content"><aside class="side-note">São José do Egito<br>Sertão do Pajeú · Pernambuco</aside><article class="prose">${C.history.map(t=>`<p>${esc(t)}</p>`).join('')}</article></div>`:tab==='fotografias'?photoGallery():videoList()}</div></div>`;}
  function projectPage(){return `<div class="container"><header class="page-heading reveal"><h1>O projeto Memória Versada</h1></header><section class="project-intro"><div><h2>O que somos</h2><img class="project-symbol" src="assets/simbolo.webp" width="1470" height="665" alt="" loading="lazy"></div><article class="prose">${C.about.slice(0,4).map(t=>`<p>${esc(t)}</p>`).join('')}<blockquote class="project-motto">“Memória Versada é casa<br>Da cultura eternizada.”</blockquote><p>${esc(C.about[4])}</p></article></section><section class="team-section"><div class="section-head"><div><h2>Equipe do projeto</h2></div></div><div class="team-grid">${C.team.map(([name,role,file])=>`<article class="team-card"><img src="assets/equipe/${file}.webp?v=2" alt="${name}" width="145" height="145" loading="lazy"><h3>${name}</h3><p>${role}</p></article>`).join('')}</div></section></div>${contribute()}`;}
  function notFound(){return '<div class="container section empty"><h1>Página não encontrada.</h1><p>Explore as obras e os autores pelo acervo.</p><a class="button" href="#/acervo">Abrir acervo</a></div>';}
  function current(){
    const [path,query='']=location.hash.replace(/^#\/?/,'').split('?');
    const params=new URLSearchParams(query);
    if(path==='acervo' && params.get('genre')==='Poesia')params.set('genre','Poema');
    // Links antigos podem usar uma forma abreviada do nome no filtro.
    const name=params.get('author');
    if(path==='acervo' && name && !works.some(w=>w.author===name)){
      const author=authorFor(name);
      const credit=author && works.find(w=>w.authorId===author.id)?.author;
      if(credit)params.set('author',credit);
    }
    return {path,params};
  }
  function route(initial=false){
    const previousPath=lastRoute.replace(/^#\/?/,'').split('?')[0];
    const {path,params}=current();const parts=path.split('/');
    const samePage=!initial && previousPath===path;
    const focused=document.activeElement;
    const focusTarget=samePage&&focused?.matches('input,select')?{id:focused.id,name:focused.name}:null;
    if(lastRoute)scrollPositions.set(lastRoute,window.scrollY);
    const scrollBefore=window.scrollY;
    let active=parts[0];if(active==='obra')active='acervo';if(active==='autor')active='biografias';
    const menu=document.querySelector('#menu-dialog');if(menu.open)menu.close();
    const photo=document.querySelector('#photo-dialog');if(photo.open)photo.close();
    // Internal tabs update only their panel, so navigation and focus remain stable.
    if(samePage && path==='historia' && main.querySelector('#history-panel')){
      const template=document.createElement('template');template.innerHTML=historyPage(params);
      const panel=main.querySelector('#history-panel');
      panel.replaceChildren(...template.content.querySelector('#history-panel').childNodes);
      const selected=params.get('aba')||'historia';
      main.querySelectorAll('.subnav a').forEach(link=>{
        const tab=new URLSearchParams(link.hash.split('?')[1]).get('aba');
        if(tab===selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
      });
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{opacity:.5},{opacity:1}],{duration:180});
    }else{
      if(!document.querySelector('#header').children.length)shell(active);
      else document.querySelectorAll('#header .cordel,#menu-dialog .cordel,#mobile-nav a,#mobile-nav button').forEach(link=>{
        const selected=link.tagName==='BUTTON'?active==='projeto':link.getAttribute('href')===url(active);
        if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
      });
      const filtersOpen=main.querySelector('#filter-fields')?.classList.contains('is-open');
      const pages={'':()=>home(),acervo:()=>catalogPage(params),biografias:()=>authorsPage(params),obra:()=>workPage(parts[1]),autor:()=>authorPage(parts[1]),historia:()=>historyPage(params),projeto:()=>projectPage()};
      main.innerHTML=(pages[parts[0]]||notFound)();
      if(samePage && filtersOpen){main.querySelector('#filter-fields')?.classList.add('is-open');main.querySelector('[data-action="filters"]')?.setAttribute('aria-expanded','true');}
      window.MVCulture?.enhance(main,parts[0]);
    }
    if(parts[0]==='acervo')try{sessionStorage.setItem('mv-last-catalog',location.hash||'#/acervo');}catch{}
    const heading=main.querySelector('h1');document.title=(heading?.textContent||'Memória Versada')+' | Memória Versada';
    const hash=location.hash||'#/';const restore=samePage?scrollBefore:(scrollPositions.get(hash)??0);lastRoute=hash;
    requestAnimationFrame(()=>{
      window.scrollTo({top:restore,behavior:'instant'});
      if(focusTarget){
        const field=focusTarget.id?document.getElementById(focusTarget.id):main.querySelector(`[name="${CSS.escape(focusTarget.name)}"]`);
        field?.focus({preventScroll:true});
      }else if(!initial&&!samePage)main.focus({preventScroll:true});
    });
  }
  function updateQuery(key,value){const {path,params}=current();if(value)params.set(key,value);else params.delete(key);params.delete('page');location.hash=url(path,Object.fromEntries(params));}
  function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('visible');setTimeout(()=>el.classList.remove('visible'),2600);}
  document.addEventListener('submit',e=>{
    if(e.target.matches('[data-search-form]')){e.preventDefault();const q=new FormData(e.target).get('q').trim();const {path,params}=current();const filters=path==='acervo'?Object.fromEntries(params):{};delete filters.page;location.hash=url('acervo',{...filters,q});}
    if(e.target.matches('[data-author-search]')){e.preventDefault();const {params}=current();location.hash=url('biografias',{...Object.fromEntries(params),q:new FormData(e.target).get('q').trim()});}
  });
  document.addEventListener('change',e=>{if(e.target.matches('#filter-fields select'))updateQuery(e.target.name,e.target.value);if(e.target.id==='sort')updateQuery('sort',e.target.value);if(e.target.id==='author-sort')updateQuery('order',e.target.value);});
  let suggestionTimer;
  document.addEventListener('input',e=>{if(!e.target.matches('[data-search-form] input'))return;clearTimeout(suggestionTimer);suggestionTimer=setTimeout(()=>{
    const input=e.target,box=document.getElementById(input.getAttribute('aria-controls'));if(!box)return;
    const q=input.value.trim();if(q.length<2){box.hidden=true;input.setAttribute('aria-expanded','false');return;}
    const {path,params}=current();const f=path==='acervo'?Object.fromEntries(params):{};const matches=S.search(works,{...f,q}).slice(0,4);
    box.innerHTML=matches.map(({work:w})=>`<a href="${url('obra/'+w.id)}">${icon('book')}<span>${esc(w.title)}<small>${esc(authorName(w))}</small></span></a>`).join('');
    box.hidden=!matches.length;input.setAttribute('aria-expanded',String(matches.length>0));
  },170);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.suggestions').forEach(x=>x.hidden=true);if(e.key==='ArrowDown'&&e.target.matches('[data-search-form] input')){const a=e.target.closest('form').querySelector('.suggestions:not([hidden]) a');if(a){e.preventDefault();a.focus();}}});
  document.addEventListener('click',async e=>{
    if(e.target.closest('.skip-link')){e.preventDefault();main.focus();main.scrollIntoView();return;}
    if(!e.target.closest('.search-form'))document.querySelectorAll('.suggestions').forEach(x=>x.hidden=true);
    const btn=e.target.closest('[data-action]');if(btn){const action=btn.dataset.action;
      if(action==='menu')document.querySelector('#menu-dialog').showModal();
      if(action==='close-menu')document.querySelector('#menu-dialog').close();
      if(action==='filters'){const panel=document.querySelector('#filter-fields');panel.classList.toggle('is-open');btn.setAttribute('aria-expanded',String(panel.classList.contains('is-open')));}
      if(action==='smaller'||action==='larger'){readerSize=Math.max(.95,Math.min(1.65,readerSize+(action==='larger'?.1:-.1)));document.querySelector('.poem')?.style.setProperty('--reader-size',readerSize+'rem');}
      if(action==='print')window.print();
      if(action==='share'){try{await navigator.clipboard.writeText(location.href);toast('Link da obra copiado.');}catch{toast('Copie o endereço da obra na barra do navegador.');}}
      if(action==='close-photo')document.querySelector('#photo-dialog').close();
      if(action==='previous-photo')stepPhoto(-1);
      if(action==='next-photo')stepPhoto(1);
    }
    const remove=e.target.closest('[data-remove-filter]');if(remove)updateQuery(remove.dataset.removeFilter,'');
    const photo=e.target.closest('[data-photo]');
    if(photo)showPhoto(Number(photo.dataset.photo));
    if(e.target.matches('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}
  });
  async function init(){try{
    const response=await fetch('data/catalog.json', {cache:'no-cache'});if(!response.ok)throw new Error('catalog');catalog=await response.json();
    catalog.authors=(catalog.authors||[]).filter(a=>a.name&&bioText(a)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    for(const a of catalog.authors){authorMap.set(S.normalize(a.name),a);for(const alias of (a.aliases||[]))authorMap.set(S.normalize(alias),a);}
    works=(catalog.works||[]).filter(w=>w.text&&w.text.trim()).map(S.prepare);
    window.addEventListener('hashchange',()=>route());route(true);
  }catch(error){shell('');main.innerHTML='<div class="container section empty"><h1>Não foi possível carregar o acervo.</h1><p>Verifique sua conexão e tente novamente.</p><button class="button" id="retry">Tentar novamente</button></div>';document.querySelector('#retry').onclick=()=>location.reload();console.error('Falha ao carregar o catálogo:',error.message);}}
  init();
})();
