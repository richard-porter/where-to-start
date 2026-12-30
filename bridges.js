// Derived at runtime. Only the approved prose supplies matches. Never change
// the original passage IDs, game graph, playlist order or curated pairings.
(() => {
  'use strict';
  const books = new Map();
  const tokens = text => text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu) || [];
  const common = new Set(('about above after again against almost already always another anyone anything around because before behind being below between beyond could doing during either enough every everybody everyone everything getting going gonna great having herself himself inside instead little looking might never nothing other outside people really should somebody someone something sometimes still their there these thing things think those through together under until whatever where which while would without').split(' '));
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const route = (key, n = 1) => '#novellas/' + key + '/' + n;

  function init(engine) {
    books.clear();
    for (const key of ['globe','second']) {
      const book = window.ReaderWorks?.[key];
      if (!book?.sections?.length) continue;
      const found = new Map();
      book.sections.forEach((s,i) => {
        for (const p of s.paragraphs) for (const w of tokens(p)) {
          if (w.length >= 5 && !common.has(w) && !found.has(w)) found.set(w,i + 1);
        }
      });
      const words = [], tracks = [];
      for (const [id, item] of Object.entries(engine.map)) {
        if (item.kind === 'word') {
          const w = item.name.toLowerCase();
          if (found.has(w)) words.push({id,w});
        } else if (item.kind === 'song' && /^[cg]\d+$/.test(id)) {
          const w = tokens(item.name).filter(t => found.has(t)).sort((a,b) => b.length-a.length)[0];
          if (w) tracks.push({id,w,title:item.name,section:found.get(w)});
        }
      }
      const longest = (a,b) => b.w.length-a.w.length;
      words.sort(longest);
      tracks.sort(longest);
      const track = tracks[0];
      // Pick only endpoints grounded in the manuscript and accepted by the game.
      const start = track || words[0];
      const end = start && [...words, ...tracks.slice(1,12)].find(x => x.id !== start.id && engine.check(start.id,x.id));
      books.set(key,{book,found,words,track,game:end && '#degrees/'+start.id+'/'+end.id});
    }
  }

  function map(d) {
    const paper = window.ReaderWorks?.paper;
    if (paper?.sections?.length && d.nodes.paper) {
      d.nodes.paper[1] = paper.title;
      d.nodes.paper[2] = 'White paper';
      d.nodes.paper[3] = paper.byline+' · '+(paper.version?'Version '+paper.version+' · ':'')+'A study of 460 Claude conversations.';
      for (const [a,b,rs] of d.edges) if (a === 'paper' && b === 'repo7') {
        for (const r of rs) if (r[0] === 'index') r[1] = 'The white paper appears under Research.';
      }
    }
    for (const [key,{book,found,words,track}] of books) {
      const id = 'nov-'+key;
      if (Object.hasOwn(d.nodes,id)) continue;
      d.nodes[id] = ['story',book.title,'Two Novellas, One Calendar',book.byline,route(key),''];
      const connect = (other,kind,why) => {
        if (!Object.hasOwn(d.nodes,other)) return;
        const [a,b] = [id,other].sort();
        d.edges.push([a,b,[[kind,why]]]);
        d.counts[kind] = (d.counts[kind] || 0) + 1;
      };
      connect('repo0','index','Dimensional Authorship');
      const candidates = Object.entries(d.nodes)
        .filter(([,n]) => n[0] === 'word' && found.has(n[1].toLowerCase()))
        .sort((a,b) => b[1][1].length - a[1][1].length);
      const matches = new Set([...words.slice(0,2).map(w=>w.id), ...candidates.map(([k])=>k)]);
      for (const k of [...matches].slice(0,4)) {
        const word = d.nodes[k][1].toLowerCase();
        connect(k,'match','“'+word+'” appears in section '+found.get(word)+'.');
      }
      if (track) connect(track.id,'match','“'+track.w+'” appears in the song title and section '+track.section+'.');
    }
    return d;
  }

  function links(key) {
    if (key === 'paper') return '<a href="#universe/paper">Paper on the map</a>';
    const data = books.get(key);
    if (!data) return '';
    const {track,game} = data;
    let html = '<a href="#universe/nov-'+key+'">Story on the map</a>';
    if (track) html += '<a href="#jukebox/'+track.id+'">“'+escape(track.w)+'” in '+escape(track.title)+'</a>';
    if (game) html += '<a href="'+game+'">Play Six Degrees</a>';
    return html;
  }

  function music(id) {
    const actions = document.querySelector('#jukeboxBody .sleeve .jActions');
    if (!actions) return;
    for (const [key,{book,track}] of books) {
      if (track?.id !== id) continue;
      const a = document.createElement('a');
      a.href = route(key,track.section);
      a.textContent = '“'+track.w+'” in '+book.title;
      a.style.overflowWrap = 'anywhere';
      actions.append(a);
    }
  }
  window.WorkBridges = {init,map,links,music};
})();
