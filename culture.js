/* Motivos vetoriais decorativos; não representam registros históricos. */
(() => {
  const cactus = `<svg viewBox="0 0 120 190" fill="none" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M53 178V29C53 9 75 9 75 29V178M53 93H34C22 93 16 84 16 74V51C16 38 32 38 32 51V70C32 75 36 77 53 77M75 122H90C103 122 109 114 109 100V79C109 66 94 66 94 79V98C94 103 88 105 75 105"/><path d="M63 28V167M22 51V74M101 80V99M36 178H91M25 185H104" stroke-width="1.5"/><path d="m46 45 7 3m22 7 7-3m-36 59 7 3m22 26 7-4m-36 20 7 3M38 175l-6-10m54 11 6-12" stroke-width="2"/></g></svg>`;
  const landscape = `<svg viewBox="0 0 1000 125" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M1 95 84 76 159 89 239 46 320 78 392 66 463 91M537 91 606 57 680 73 745 38 827 75 900 64 999 94" stroke-width="2"/><path d="m155 101 87-39 63 30m300-21 69 16m71-35 57 33M0 107h380m240 0h380M460 102c-60 19-25 21 49 21m21-23c91 8 51 15 11 18" stroke-width="1.2"/><path d="M463 78a37 37 0 0 1 74 0M500 28V16m-28 19-7-11m-14 27-12-6m94-10 7-11m10 27 12-6" stroke-width="2"/><path d="M108 101V48c0-12 12-12 12 0v53m-12-23H96V61m24 25h12V70M863 101V49c0-12 12-12 12 0v52m-12-21h-12V64m24 27h12V75" stroke-width="4"/></g></svg>`;
  let observer;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function enhance(main, path) {
    observer?.disconnect();
    if(path==='') {
      main.querySelector('.hero-visual')?.insertAdjacentHTML('beforeend',`<span class="sertão-cactus">${cactus}</span>`);
      main.querySelector('.stat-line')?.insertAdjacentHTML('beforebegin',`<div class="sertão-landscape container">${landscape}</div>`);
    }
    main.querySelector('.side-note')?.insertAdjacentHTML('beforeend',`<span class="history-cactus">${cactus}</span>`);
    if(reduced.matches || !('IntersectionObserver' in window)) return;
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
    }),{threshold:.08});
    main.querySelectorAll('.work-card,.author-row,.author-entry,.photo-card,.team-card,.city-feature,.sertão-landscape').forEach((el,i)=>{
      el.classList.add('scroll-entry');el.style.setProperty('--entry-delay',`${i%3*45}ms`);observer.observe(el);
    });
  }
  reduced.addEventListener('change',()=>{
    if(reduced.matches){observer?.disconnect();document.querySelectorAll('.scroll-entry').forEach(el=>el.classList.add('is-visible'));}
  });
  window.MVCulture={enhance};
})();
