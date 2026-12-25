(() => {
  const $ = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const colors = ['#e75676','#179e95','#eda42a','#7764d3','#3885d2','#84a938','#ad5839'];
  const names = ['분홍','청록','노랑','보라','파랑','연두','갈색'];
  const symbols = '♥◆★●▲✿■';
  const auth = window.PuzzlinnAuth;
  let board, id, selected, history, hints, key, stages, guest, uid, version = 0;

  function spool(stack, i) {
    const layers = stack.map((c,k) => {
      const y = 95-24*k;
      return `<g transform="translate(0 ${y})">
        <rect x="9" width="70" height="26" rx="10" fill="${colors[c]}"/>
        <rect x="9" width="70" height="26" rx="10" fill="url(#shade${i})"/>
        <path d="M13 6Q44 12 75 5M11 11Q44 17 77 10M12 17Q44 22 76 16M16 21Q44 26 72 21" stroke="white" opacity=".36" stroke-width="2" fill="none"/>
        <text x="44" y="19" text-anchor="middle" fill="white" stroke="#50282755" paint-order="stroke" stroke-width="2" font-size="17">${symbols[c]}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 88 140" aria-hidden="true">
      <defs><linearGradient id="shade${i}"><stop stop-opacity=".27"/><stop offset=".28" stop-color="white" stop-opacity=".21"/><stop offset=".62" stop-opacity="0"/><stop offset="1" stop-opacity=".31"/></linearGradient></defs>
      <rect x="26" y="15" width="36" height="108" fill="#eab67a"/>
      <rect x="26" y="15" width="36" height="108" fill="url(#shade${i})"/>
      <rect x="4" y="114" width="80" height="18" rx="9" fill="#ac643c"/>
      <rect x="4" y="111" width="80" height="15" rx="8" fill="#edb275"/>
      ${layers}
      <rect x="4" y="8" width="80" height="17" rx="9" fill="#ad633d"/>
      <rect x="4" y="5" width="80" height="15" rx="8" fill="#efb87b"/>
      <ellipse cx="44" cy="11" rx="12" ry="4" fill="#925134"/>
    </svg>`;
  }

  function render(message) {
    $('stage').textContent = '스테이지 ' + id;
    $('moves').textContent = '이동 ' + history.length + ' · 힌트 ' + hints;
    $('undo').disabled = !history.length;
    $('hint').disabled = Yarn.won(board);
    $('board').style.gridTemplateColumns = 'repeat(' + (board.length <= 4 ? board.length : board.length <= 6 ? 3 : board.length <= 8 ? 4 : 5) + ', 1fr)';
    $('board').replaceChildren(...board.map((s,i) => {
      const b = document.createElement('button');
      b.className = 'spool';
      b.innerHTML = spool(s,i);
      b.dataset.label = Yarn.full(s) ? '✓ 완성' : (i+1)+'번';
      b.setAttribute('aria-label', (i+1)+'번 '+(s.length ? '위부터 '+s.slice().reverse().map(c=>names[c]).join(' ') : '비어 있음'));
      b.setAttribute('aria-pressed', selected === i);
      if (selected === i) b.classList.add('selected');
      else if (selected !== null && Yarn.move(board,selected,i)) b.classList.add('target');
      b.onclick = () => pick(i);
      return b;
    }));
    $('note').textContent = message || (selected === null ? '옮길 실을 골라 주세요' : '초록 테두리의 실패를 눌러 주세요');
  }

  function start(n) {
    dialog.close();
    id = n;
    board = Yarn.stage(n);
    selected = null;
    history = [];
    hints = 0;
    render();
  }

  function wind(from,to,color) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = $('board').children[from].getBoundingClientRect();
    const b = $('board').children[to].getBoundingClientRect();
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
    const x = a.left+a.width/2, y = b.left+b.width/2;
    svg.innerHTML = `<path d="M${x} ${a.top+30} Q${(x+y)/2} ${Math.min(a.top,b.top)-60} ${y} ${b.top+30}" fill="none" stroke="${colors[color]}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`;
    document.body.append(svg);
    svg.firstChild.animate([{strokeDashoffset:1},{strokeDashoffset:0},{strokeDashoffset:-1}],440).finished.then(()=>svg.remove());
    $('board').children[to].animate([{transform:'rotate(-7deg)'},{transform:'rotate(6deg)'},{transform:'none'}],360);
  }

  function pick(i) {
    if (Yarn.won(board)) return menu(true);
    if (selected === i) selected = null;
    else if (selected === null) {
      if (!board[i].length || Yarn.full(board[i])) return render('실이 남은 미완성 실패를 골라 주세요');
      selected = i;
      if (!board.some((_,j)=>Yarn.move(board,i,j))) {
        selected = null;
        return render('이 실은 옮길 곳이 없어요');
      }
    } else {
      const from = selected, next = Yarn.move(board,from,i);
      if (!next) return render('빈 곳이나 같은 색 위로만 옮길 수 있어요');
      history.push(board);
      board = next;
      selected = null;
      render();
      wind(from,i,board[i].at(-1));
      if (Yarn.won(board)) {
        const bestStars = Math.max(stages[id]?.bestStars || 0, 3-hints, 1);
        stages[id] = {cleared:true,bestStars};
        try { localStorage.setItem(key,JSON.stringify({stages})); } catch {}
        if (uid) auth.saveGame('yarn',{stages});
        render('모든 실을 정리했어요!');
        menu(true);
      }
      return;
    }
    render();
    $('board').children[i].focus({preventScroll:true});
  }

  function menu(clear) {
    const box = $('choices');
    box.replaceChildren();
    dialog.querySelector('h2').textContent = clear ? '정리 완료! ' + '★'.repeat(Math.max(1,3-hints)) : '스테이지 선택';
    if (clear) {
      const next = document.createElement('button');
      next.id = 'next';
      next.textContent = guest ? '홈에서 로그인하기' : id===50 ? '처음부터 다시' : '다음 스테이지';
      next.onclick = () => guest ? location.assign('index.html') : start(id%50+1);
      box.append(next);
    } else {
      for (let n=1;n<=50;n++) {
        const b = document.createElement('button');
        b.disabled = n>1 && (guest || !stages[n-1]?.cleared);
        b.innerHTML = n+'<small>'+ '★'.repeat(stages[n]?.bestStars || 0)+'</small>';
        b.onclick = () => start(n);
        box.append(b);
      }
    }
    dialog.showModal();
  }

  $('close').onclick = () => dialog.close();
  $('levels').onclick = () => menu(false);
  $('reset').onclick = () => start(id);
  $('undo').onclick = () => {
    if (history.length) board = history.pop();
    selected = null;
    render();
  };
  $('hint').onclick = () => {
    const path = Yarn.solve(board);
    if (!path?.length) return render('풀이를 찾지 못했어요. 한 수 되돌려 보세요');
    const [i,j] = path[0];
    hints++;
    selected = i;
    render((i+1)+'번 → '+(j+1)+'번 · 힌트 없이 완성하면 별 3개!');
  };

  $('levels').disabled = $('hint').disabled = $('undo').disabled = $('reset').disabled = true;
  $('note').textContent = '공방을 준비하고 있어요…';
  auth.onChange(async state => {
    const seq = ++version;
    dialog.close();
    $('board').replaceChildren();
    $('levels').disabled = $('hint').disabled = $('undo').disabled = $('reset').disabled = true;
    uid = state.user?.uid;
    guest = state.configured && (!uid || state.needsSignup);
    $('login').hidden = !guest;
    key = 'puzzlinn_yarn_save_v1' + (uid ? '__'+uid : '');
    stages = {};
    try { stages = JSON.parse(localStorage.getItem(key))?.stages || {}; } catch {}
    if (uid) {
      try {
        const cloud = await auth.loadGame('yarn');
        if (seq !== version) return;
        for (const [n,r] of Object.entries(cloud?.stages || {})) {
          if (r.bestStars > (stages[n]?.bestStars || 0)) stages[n] = r;
        }
        const trial = JSON.parse(localStorage.getItem('puzzlinn_yarn_save_v1'))?.stages?.[1];
        if (!guest && trial?.cleared && !stages[1]) {
          stages[1] = trial;
          auth.saveGame('yarn',{stages});
        }
      } catch {
        if (seq !== version) return;
        $('note').textContent = '저장 기록을 불러오지 못했어요. 새로고침해 주세요.';
        return;
      }
    }
    let n = 1;
    while (!guest && n < 50 && stages[n]?.cleared) n++;
    $('levels').disabled = $('reset').disabled = false;
    start(n);
  });
})();
