/* A busca usa apenas registros do acervo, sem serviços externos. */
(function(root) {
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g,' ').trim();
  function distance(a,b) {
    const rows=Array.from({length:a.length+1},(_,i)=>[i]);
    for(let j=0;j<=b.length;j++) rows[0][j]=j;
    for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) {
      rows[i][j]=Math.min(rows[i-1][j]+1, rows[i][j-1]+1, rows[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) rows[i][j]=Math.min(rows[i][j],rows[i-2][j-2]+1);
    }
    return rows[a.length][b.length];
  }
  function prepare(work) {
    const title=normalize(work.title), author=normalize(work.author), tags=normalize((work.tags||[]).join(' '));
    const text=normalize(work.text);
    return {...work,_title:title,_author:author,_tags:tags,_text:text,_words:[...new Set((title+' '+author+' '+tags+' '+text).split(' '))]};
  }
  function score(work,query) {
    const q=normalize(query); if(!q) return {score:1,approximate:false};
    let total=0,approximate=false;
    for(const token of q.split(' ')) {
      if(work._title.includes(token)) total+=12;
      else if(work._author.includes(token)) total+=10;
      else if(work._tags.includes(token)) total+=8;
      else if(work._text.includes(token)) total+=3;
      else {
        const limit=token.length>=7?2:token.length>=4?1:0;
        if(!limit||!work._words.some(w=>Math.abs(w.length-token.length)<=limit&&distance(w,token)<=limit)) return null;
        total+=1; approximate=true;
      }
    }
    if(work._title===q) total+=60;
    else if(work._title.includes(q)) total+=20;
    if(work._author===q) total+=30;
    return {score:total,approximate};
  }
  function search(works,filters={}) {
    return works.filter(w=>(!filters.genre||w.genre===filters.genre)&&(!filters.author||w.author===filters.author)&&(!filters.city||w.city===filters.city)&&(!filters.tag||(w.tags||[]).includes(filters.tag)))
      .map(w=>({work:w,match:score(w,filters.q)})).filter(x=>x.match)
      .sort((a,b)=>Number(a.match.approximate)-Number(b.match.approximate)||b.match.score-a.match.score||a.work.title.localeCompare(b.work.title,'pt-BR'));
  }
  const api={normalize,distance,prepare,score,search};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  root.MVSearch=api;
})(typeof window!=='undefined'?window:globalThis);
