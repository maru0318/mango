/*
 * Mango / 방울이 힐링 기능 확장 모듈
 * 사용법: index.html의 </body> 바로 앞에 아래 스크립트를 추가하세요.
 * <script src="./mango-addon.js" defer></script>
 * 기존 HTML/CSS/JS를 수정하지 않고 독립 UI를 추가합니다.
 */
(() => {
  'use strict';
  if (window.__mangoAddonLoaded) return;
  window.__mangoAddonLoaded = true;

  const KEY = 'mango-addon-state-v1';
  const quotes = [
    '오늘도 충분히 잘했어. 이제 잠깐 쉬어도 돼.',
    '천천히 가도 괜찮아. 너만의 속도가 있으니까.',
    '모든 날이 반짝일 필요는 없어. 오늘은 포근하면 충분해.',
    '애쓴 마음을 알아주는 사람이 여기 한 마리 있어. 멍!',
    '지나간 일은 장작처럼 내려놓고, 지금의 온기를 느껴봐.',
    '아무것도 하지 않는 시간도 소중한 시간이야.',
    '내일의 걱정은 내일의 네가 해결할 거야.'
  ];
  const events = [
    ['✨', '별똥별이 지나갔어요. 소원을 하나 빌어보세요.'],
    ['🪲', '반딧불이가 방울이 주변을 맴돌아요.'],
    ['🐈', '담장 위로 고양이가 살금살금 지나갔어요.'],
    ['🍂', '바람이 불어 낙엽 한 장이 화로 옆에 내려앉았어요.'],
    ['🐦', '작은 새가 마당에 잠시 들렀다 갔어요.'],
    ['💛', '방울이가 꼬리를 흔들며 당신을 바라봐요.']
  ];
  const moods = ['기분 좋은 얼굴로 꼬리를 흔들어요.', '따뜻한 곳에 몸을 동그랗게 말았어요.', '당신을 빤히 바라보고 있어요.', '하품을 하고 기지개를 켜요.', '귀를 쫑긋 세우고 소리를 듣고 있어요.'];

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (_) { return {}; }
  }
  const state = Object.assign({ pets: 0, burned: 0, visits: 0, lastVisit: '', timerEnd: 0 }, load());
  const today = new Date().toLocaleDateString('sv-SE');
  if (state.lastVisit !== today) {
    state.lastVisit = today;
    state.visits += 1;
    save();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const el = (tag, attrs = {}, html = '') => {
    const n = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => k === 'class' ? n.className = v : k.startsWith('on') ? n.addEventListener(k.slice(2).toLowerCase(), v) : n.setAttribute(k, v));
    if (html) n.innerHTML = html;
    return n;
  };

  const style = el('style');
  style.textContent = `
  #mango-addon{--ma-bg:rgba(35,29,27,.94);--ma-line:rgba(255,255,255,.14);font-family:system-ui,-apple-system,sans-serif;color:#fff;z-index:9998}
  #mango-addon *{box-sizing:border-box} #ma-launch{position:fixed;right:16px;bottom:18px;width:54px;height:54px;border:1px solid #ffffff44;border-radius:50%;background:#49372f;color:white;font-size:25px;box-shadow:0 5px 22px #0005;cursor:pointer}
  #ma-panel{position:fixed;right:14px;bottom:82px;width:min(340px,calc(100vw - 28px));max-height:min(78vh,680px);overflow:auto;background:var(--ma-bg);backdrop-filter:blur(16px);border:1px solid var(--ma-line);border-radius:20px;padding:16px;box-shadow:0 12px 40px #0007;display:none}
  #ma-panel.open{display:block;animation:ma-in .2s ease-out}@keyframes ma-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .ma-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.ma-title{font-weight:750;font-size:16px}.ma-close{border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer}
  .ma-dog{display:flex;gap:12px;align-items:center;padding:12px;border-radius:15px;background:#ffffff10}.ma-face{font-size:43px;line-height:1}.ma-dog strong{display:block;font-size:14px}.ma-muted{font-size:12px;opacity:.75;line-height:1.5;margin-top:3px}
  .ma-quote{font-size:13px;line-height:1.65;padding:12px 13px;margin:12px 0;border-left:3px solid #e7b77e;background:#ffffff0c;border-radius:8px}
  .ma-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ma-btn{border:1px solid var(--ma-line);background:#ffffff12;color:#fff;border-radius:11px;padding:11px 9px;font-size:13px;cursor:pointer}.ma-btn:active{transform:scale(.98)}.ma-btn.primary{background:#9a6745;border-color:#b98661}
  .ma-section{font-size:12px;font-weight:700;opacity:.8;margin:14px 0 7px}.ma-input{width:100%;min-height:76px;resize:vertical;border:1px solid var(--ma-line);border-radius:11px;background:#ffffff12;color:#fff;padding:10px;font:inherit;font-size:13px}.ma-input::placeholder{color:#ffffff88}
  .ma-stats{display:flex;gap:8px;margin-top:12px}.ma-stat{flex:1;text-align:center;padding:9px 5px;background:#ffffff0d;border-radius:10px}.ma-stat b{display:block;font-size:17px}.ma-stat span{font-size:10px;opacity:.7}
  #ma-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;pointer-events:none;background:#241d1aee;color:#fff;border:1px solid #ffffff33;padding:11px 16px;border-radius:24px;font-size:13px;z-index:10000;max-width:calc(100vw - 32px);text-align:center;transition:.25s}#ma-toast.show{opacity:1;transform:translate(-50%,0)}
  .ma-timer{display:flex;gap:7px;align-items:center}.ma-timer select{flex:1;min-width:0;background:#44352e;color:#fff;border:1px solid var(--ma-line);padding:10px;border-radius:10px}
  @media(prefers-reduced-motion:reduce){#ma-panel{animation:none}#ma-toast{transition:none}}
  `;
  document.head.appendChild(style);

  const root = el('div', { id: 'mango-addon' });
  const launch = el('button', { id: 'ma-launch', type: 'button', 'aria-label': '방울이 메뉴 열기', title: '방울이와 쉬어가기' }, '🐾');
  const panel = el('section', { id: 'ma-panel', role: 'dialog', 'aria-label': '방울이와 쉬어가기' });
  panel.innerHTML = `
    <div class="ma-head"><div class="ma-title">🐾 방울이와 쉬어가기</div><button class="ma-close" type="button" aria-label="닫기">×</button></div>
    <div class="ma-dog"><div class="ma-face" aria-hidden="true">🐶</div><div><strong>방울이</strong><div class="ma-muted" id="ma-mood">오늘도 여기서 기다리고 있었어요.</div></div></div>
    <div class="ma-quote" id="ma-quote"></div>
    <div class="ma-grid"><button class="ma-btn primary" id="ma-pet">🐾 방울이 쓰다듬기</button><button class="ma-btn" id="ma-newquote">💌 위로 한마디</button></div>
    <div class="ma-section">🔥 마음속 걱정 내려놓기</div>
    <textarea class="ma-input" id="ma-worry" maxlength="180" placeholder="오늘 마음에 걸렸던 일을 적어보세요."></textarea>
    <button class="ma-btn primary" id="ma-burn" style="width:100%;margin-top:8px">🔥 종이를 화로에 태우기</button>
    <div class="ma-section">⏳ 불멍 타이머</div>
    <div class="ma-timer"><select id="ma-minutes" aria-label="타이머 시간"><option value="5">5분</option><option value="10" selected>10분</option><option value="15">15분</option><option value="30">30분</option></select><button class="ma-btn" id="ma-timer-start">시작</button><button class="ma-btn" id="ma-timer-stop">취소</button></div>
    <div class="ma-muted" id="ma-timer-label" aria-live="polite" style="margin-top:7px">잠시 아무것도 하지 않아도 괜찮아요.</div>
    <div class="ma-stats"><div class="ma-stat"><b id="ma-pets">0</b><span>쓰다듬은 횟수</span></div><div class="ma-stat"><b id="ma-burns">0</b><span>내려놓은 고민</span></div><div class="ma-stat"><b id="ma-visits">1</b><span>방문한 날</span></div></div>
    <div class="ma-muted" style="text-align:center;margin-top:12px">작은 쉼표가 모여 좋은 하루가 되기를.</div>`;
  const toast = el('div', { id: 'ma-toast', role: 'status', 'aria-live': 'polite' });
  root.append(launch, panel, toast);
  document.body.appendChild(root);

  let toastTimer, timerInterval;
  function say(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }
  function refresh() {
    panel.querySelector('#ma-pets').textContent = state.pets;
    panel.querySelector('#ma-burns').textContent = state.burned;
    panel.querySelector('#ma-visits').textContent = state.visits;
  }
  function newQuote() { panel.querySelector('#ma-quote').textContent = '“' + pick(quotes) + '”'; }
  function setMood(message) { panel.querySelector('#ma-mood').textContent = message || pick(moods); }
  function openPanel() { panel.classList.add('open'); launch.setAttribute('aria-expanded', 'true'); }
  function closePanel() { panel.classList.remove('open'); launch.setAttribute('aria-expanded', 'false'); }

  launch.addEventListener('click', () => panel.classList.contains('open') ? closePanel() : openPanel());
  panel.querySelector('.ma-close').addEventListener('click', closePanel);
  panel.querySelector('#ma-pet').addEventListener('click', () => {
    state.pets += 1; save(); refresh(); setMood('쓰다듬어 줘서 행복해요! 꼬리를 살랑살랑~'); say('🐶 방울이가 꼬리를 힘차게 흔들어요!');
  });
  panel.querySelector('#ma-newquote').addEventListener('click', () => { newQuote(); say('오늘의 작은 위로를 전해요.'); });
  panel.querySelector('#ma-burn').addEventListener('click', () => {
    const input = panel.querySelector('#ma-worry');
    const worry = input.value.trim();
    if (!worry) { say('먼저 마음속 이야기를 짧게 적어주세요.'); input.focus(); return; }
    state.burned += 1; save(); refresh(); input.value = '';
    say('🔥 마음속 걱정을 불꽃에 살며시 내려놓았어요.');
    setMood('괜찮아요. 이제 조금 가벼워져도 돼요.');
    newQuote();
  });
  panel.querySelector('#ma-timer-start').addEventListener('click', () => {
    clearInterval(timerInterval);
    const seconds = Number(panel.querySelector('#ma-minutes').value) * 60;
    state.timerEnd = Date.now() + seconds * 1000; save(); updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
    say('⏳ 이제 편안하게 불꽃을 바라봐요.');
  });
  panel.querySelector('#ma-timer-stop').addEventListener('click', () => {
    clearInterval(timerInterval); state.timerEnd = 0; save();
    panel.querySelector('#ma-timer-label').textContent = '타이머가 취소되었어요. 쉬고 싶을 때 다시 시작해요.';
  });
  function updateTimer() {
    const remain = Math.max(0, Math.ceil((state.timerEnd - Date.now()) / 1000));
    if (!state.timerEnd || remain <= 0) {
      clearInterval(timerInterval); state.timerEnd = 0; save();
      panel.querySelector('#ma-timer-label').textContent = '불멍 시간이 끝났어요. 오늘도 수고했어요. 🐾';
      if (remain === 0) say('🔔 불멍 시간이 끝났어요. 방울이가 잘 쉬었다고 인사해요!');
      return;
    }
    panel.querySelector('#ma-timer-label').textContent = `남은 시간 ${String(Math.floor(remain / 60)).padStart(2, '0')}:${String(remain % 60).padStart(2, '0')} · 편안히 쉬어가세요.`;
  }

  newQuote(); refresh(); setMood('오늘도 여기서 기다리고 있었어요.');
  // 랜덤 이벤트: 첫 방문 20초 후부터 70~120초 사이에 한 번씩 등장
  function scheduleEvent() {
    setTimeout(() => {
      if (!document.hidden && Math.random() < 0.72) {
        const event = pick(events);
        say(event[0] + ' ' + event[1]);
        setMood(event[1]);
      }
      scheduleEvent();
    }, 70000 + Math.random() * 50000);
  }
  setTimeout(scheduleEvent, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.timerEnd) updateTimer(); });
  if (state.timerEnd > Date.now()) { openPanel(); updateTimer(); timerInterval = setInterval(updateTimer, 1000); }
})();
