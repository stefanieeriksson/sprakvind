// games/after-round.js: The screen after the first round: the level, which situations they want the language for, and on to the Café.

// Her call, 21 Dec 2026. The situations are saved (S.fr.need, per language) but change nothing yet; the button goes to the
// Café. [id, title, what it covers, drawing]; the last ones are for fun. "Other" is a choice, not a form.
const FR_NEEDS = {
  sv: [
    [
      'daily',
      'Everyday life',
      'Shopping, seeing a doctor, renting a home, letters from the authorities',
      'bag'
    ],
    ['work', 'Work', 'Meetings, emails and the small talk at fika', 'cup'],
    ['people', 'People around me', 'Neighbours, friends, my partner’s family, my children’s school', 'talk'],
    ['course', 'A course or a test', 'SFI, school, citizenship', 'cap'],
    ['laundry', 'The notes in the laundry room', 'Especially the underlined ones', 'note'],
    ['weather', 'Complaining about the weather', 'Like someone who was born here', 'rain'],
    ['other', 'Something else', 'None of the above, or all of it', 'star']
  ],
  en: [
    ['course', 'School', 'Tests, essays and speaking in front of the class', 'cap'],
    ['media', 'Games, films and series', 'Without the subtitles', 'play'],
    ['travel', 'Travel', 'Asking the way, and understanding the answer', 'bag'],
    ['work', 'Work', 'Meetings, emails and small talk', 'cup'],
    ['argue', 'Arguing online', 'And winning', 'talk'],
    ['humour', 'British humour', 'When do they actually mean it?', 'rain'],
    ['other', 'Something else', 'None of the above, or all of it', 'star']
  ],
  '': [
    ['course', 'School', 'Homework, tests and speaking in class', 'cap'],
    ['travel', 'Travel', 'Asking the way, and understanding the answer', 'bag'],
    ['people', 'People', 'Friends, family, someone else’s family', 'talk'],
    ['work', 'Work', 'Meetings, emails and small talk', 'cup'],
    ['songs', 'Songs', 'Finding out what I’ve been singing all these years', 'play'],
    ['waiter', 'Ordering dinner', 'Without the waiter switching to English', 'note'],
    ['other', 'Something else', 'None of the above, or all of it', 'star']
  ]
};
const frNeeds = () => FR_NEEDS[LANG.code] || FR_NEEDS[''];
// small solid drawings on a 40 × 40 square
const AFT_ART = {
  bag: '<path d="M8 15h24l-2.4 19H10.4z"/><path d="M14 17v-4a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3"/>',
  cup: '<path d="M7 16h21v10a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z"/><path d="M28 19h2.5a4 4 0 0 1 0 8H28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M13 12q-2-3 0-6M20 12q-2-3 0-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  talk: '<path d="M5 7h22v14H15l-6 6v-6H5z"/><path d="M30 14h5v14h-3v5l-5-5H17v-4h13z"/>',
  cap: '<path d="M20 7 38 15 20 23 2 15z"/><path d="M9 21v7c6 5 16 5 22 0v-7l-11 5z"/><path d="M35.5 16.5V28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  note: '<path d="M8 5h24v25l-6 5H8z"/><path d="M13 13h14M13 19h14M13 25h7" stroke="var(--ab,#fff)" stroke-width="2.6" stroke-linecap="round"/>',
  rain: '<path d="M11 24a7 7 0 0 1 .6-14 9 9 0 0 1 17 2.4A6 6 0 0 1 29 24z"/><path d="M13 28l-2 6M21 28l-2 6M29 28l-2 6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  play: '<path d="M4 9h32v22H4z"/><path d="M17 14.5v11l9-5.5z" fill="var(--ab,#fff)"/>',
  star: '<path d="m20 4 4.7 10.3 11.3 1.3-8.4 7.6 2.3 11.1L20 28.7l-9.9 5.6 2.3-11.1L4 15.6l11.3-1.3z"/>'
};
const aftSvg = k => `<svg viewBox="0 0 40 40" aria-hidden="true" fill="currentColor">${AFT_ART[k]}</svg>`;

let afterCur = null; // {s: the round (null when opened from Settings), c: the level}
function afterShow(s, c) {
  afterCur = { s, c };
  afterDraw();
  toGame();
}
function afterDraw() {
  if (!afterCur) return;
  const { s, c } = afterCur,
    v = altOf('aft'),
    lv = FR_CATS.indexOf(c),
    need = (S.fr && S.fr.need) || {};
  look('');
  stageEl.style.minHeight = '';
  const scale = `<ol class="aftsc" aria-label="The four levels">${FR_CATS.map((x, i) => `<li class="${i < lv ? 'on' : i === lv ? 'on me' : ''}"${i === lv ? ' aria-current="true"' : ''}><i aria-hidden="true"></i><span>${x.n}</span></li>`).join('')}</ol>`;
  $('#stage').innerHTML = `<section class="aft aft${v}" aria-labelledby="afth">
 <header class="afthd"><p class="aftk">${tr(`Your ${LANG.name} right now`)}</p><h3 id="afth">${c.n}</h3><p class="aftd">${c.d}</p>${scale}</header>
 <div class="aftq"><h4 id="aftqh">${tr(`Which situations do you want better ${LANG.name} for?`)}</h4><p>Pick as many as you like.</p>
 <div class="aftn" role="group" aria-labelledby="aftqh">${frNeeds()
   .map(
     ([id, t, d, a]) =>
       `<button type="button" class="aftb" data-need="${id}" aria-pressed="${!!need[id]}"><span class="afti">${aftSvg(a)}</span><span class="aftt"><b>${t}</b><small>${d}</small></span></button>`
   )
   .join('')}</div></div>
 <footer class="aftgo endb"><button type="button" class="pri" id="aftgo">${gameIn('mkt') ? 'Go to the Café' : 'Start playing'}</button>${altDots('aft')}</footer>
 ${s && S.petTest ? frWhy(s, c) : ''}</section>`;
  $('#stage .aftn').onclick = e => {
    const b = e.target.closest('[data-need]');
    if (!b) return;
    const n = Object.assign({}, S.fr && S.fr.need);
    if (n[b.dataset.need]) delete n[b.dataset.need];
    else n[b.dataset.need] = 1;
    S.fr = Object.assign({}, S.fr, { need: n, t: Date.now() });
    save();
    b.setAttribute('aria-pressed', !!n[b.dataset.need]);
  };
  $('#aftgo').onclick = () => (gameIn('mkt') ? goCafe(7) : start());
  const ag = $('#fragain');
  if (ag) ag.onclick = () => GO[s.m](frSet(s.m));
}
// the Café's start screen; n: how many customers for someone who hasn't chosen a size yet
function goCafe(n) {
  S.setup = S.setup || {};
  S.setup.mkt = Object.assign({ n }, S.setup.mkt, { t: 'cafe' });
  save();
  switchTo('mkt', () => start());
  toGame();
}
