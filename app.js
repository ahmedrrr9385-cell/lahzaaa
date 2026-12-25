// The easy order page: pick a gift, write two names, pay, send on WhatsApp.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const cfg = Object.assign({ brand: 'لحظة', whatsapp: '', price: '', payNumber: '', instagram: '' }, window.SITE);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const phone = String(cfg.whatsapp).replace(/\D/g, ''), waLink = t => `https://wa.me/${phone}?text=${encodeURIComponent(t)}`;
  // TikTok, Instagram and Facebook open links in their own small browser, where new tabs often do nothing
  const inApp = /musical_ly|bytedance|tiktok|trill|instagram|fban|fbav/i.test(navigator.userAgent);

  const GIFTS = [
    { id: 'garden', n: 'الجنينة', t: 'ورد بيطلع على إيدها، وقطط، ونجوم بترسم قلب.' },
    { id: 'palace', n: 'القصر', t: 'بوابة بتتفتح بلمسة، وقاعة بتنوّر شمعة شمعة، واسمها في السما.' },
    { id: 'snow', n: 'ليلة التلج', t: 'كورة تلج، وشجرة تعلّق عليها النجمة، وهدايا وراها كلامك.' },
    { id: 'chest', n: 'الصندوق', t: 'مقفول بتاريخ بينكم، وجوّاه وردة وجوابات وألبوم صوركم.' }
  ], OTHER = { id: 'other', n: 'فكرة جديدة', t: 'قول اللي في دماغك، ونعمل شكل جديد على مزاجك.' };
  const WHY = ['عيد ميلاد', 'راس السنة', 'ذكرى تخصّنا', 'خطوبة أو جواز', 'صلح'];
  const gift = id => id === 'other' ? OTHER : GIFTS.find(g => g.id === id);

  $$('[data-price]').forEach(e => e.textContent = cfg.price);
  $$('[data-pay]').forEach(e => e.textContent = cfg.payNumber);
  $$('[data-ask]').forEach(e => { e.href = waLink('عندي سؤال عن موقع الهدية'); if (inApp) e.removeAttribute('target'); });
  if (/^https:\/\//.test(cfg.instagram)) { $('#ig').href = cfg.instagram; $('#ig').hidden = false; }

  const ALL = [...GIFTS, OTHER];
  $('#grid').innerHTML = ALL.map(g => `<button type="button" class="card" data-gift="${g.id}">${Toys.html(g.id)}<span class="tx"><b>${g.n}</b><span>${g.t}</span></span><span class="see">${g === OTHER ? 'اطلبه' : 'اتفرج عليه'}</span></button>`).join('');
  $('#pick').innerHTML = ALL.map(g => `<label class="row"><input type="radio" name="gift" value="${g.id}"><img class="art" src="3d/${g.id}.webp" alt="" width="960" height="560" loading="lazy"><b>${g.n}</b><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg></label>`).join('');
  $('#hero3d').innerHTML = Toys.html('hero', 900, 1060);
  Toys.start();
  $('#why').innerHTML = WHY.map(w => `<label><input type="checkbox" name="why" value="${w}"><span>${w}</span></label>`).join('');
  $('#why').onchange = e => $$('[name=why]').forEach(x => { if (x !== e.target) x.checked = false; });

  /* ---- what the customer has filled so far: a refresh loses nothing but the picture ---- */
  const KEEP = 'lahza-easy', st = { gift: '', code: '', part: 1 };
  let shot = null, prev = '';
  try { Object.assign(st, JSON.parse(sessionStorage.getItem(KEEP)) || {}); } catch { /* private mode */ }
  $('#her').value = st.her || ''; $('#me').value = st.me || ''; $$('[name=why]').forEach(x => x.checked = x.value === st.why);
  const save = () => { st.her = $('#her').value.trim(); st.me = $('#me').value.trim(); st.why = ($('[name=why]:checked') || {}).value || ''; try { sessionStorage.setItem(KEEP, JSON.stringify(st)); } catch { /* private mode */ } };
  $('#f').addEventListener('input', () => { save(); if (!$('#err').hidden) err(''); });

  /* ---- screens: the phone's own back button always goes one screen back ---- */
  let stack = [{ v: 'home' }], from = null;
  const now = () => stack[stack.length - 1];
  const tell = () => { try { history.pushState({ d: stack.length - 1 }, ''); } catch { /* sandboxed */ } };
  const go = s => { stack.push(s); tell(); paint(); };
  const back = () => { if (stack.length < 2) return; const d = stack.length; let h = false; try { h = history.state && history.state.d > 0; if (h) history.back(); } catch { h = false; } if (!h) { stack.pop(); paint(); } else setTimeout(() => { if (stack.length === d && now() !== null && history.state && history.state.d < d - 1) { stack.length = history.state.d + 1; paint(); } }, 300); };
  const home = () => { stack = [{ v: 'home' }]; try { history.replaceState({ d: 0 }, ''); } catch { /* sandboxed */ } paint(); };
  try { history.replaceState({ d: 0 }, ''); } catch { /* sandboxed */ }
  addEventListener('popstate', e => { const d = (e.state && e.state.d) || 0; if (d < stack.length - 1) { stack.length = d + 1; paint(); } });

  const lv = $('#lv');
  let shown = 'home';
  function paint() {
    const s = now(), draw = () => {
      $('#look').hidden = s.v !== 'look'; $('#order').hidden = s.v !== 'order';
      $('#home').inert = $('#bar').inert = s.v !== 'home'; document.documentElement.classList.toggle('lock', s.v !== 'home');
      if (s.v === 'look') { const g = gift(s.g); $('#lt').textContent = g.n; $('#lp').textContent = g.t; lv.poster = `media/poster-${g.id}.jpg`; if (lv.dataset.g !== g.id) { lv.dataset.g = g.id; lv.src = `media/clip-${g.id}.mp4`; } lv.play().catch(() => {}); } else lv.pause();
      if (s.v === 'order') step(s.step);
      Toys.stop = s.v !== 'home'; if (!Toys.stop) Toys.wake();
    };
    const was = shown; shown = s.v;
    // the tapped picture grows into the full screen, and shrinks back to its place
    const pic = from && from.isConnected && (was === 'look' || s.v === 'look') && (was === 'home' || s.v === 'home') ? from : null;
    if (pic && !calm && document.startViewTransition && !document.hidden) {
      (was === 'home' ? pic : lv).style.viewTransitionName = 'gift';
      const t = document.startViewTransition(() => { pic.style.viewTransitionName = lv.style.viewTransitionName = ''; draw(); (s.v === 'look' ? lv : pic).style.viewTransitionName = 'gift'; });
      t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { pic.style.viewTransitionName = lv.style.viewTransitionName = ''; });
    } else draw();
    if (s.v !== 'home' && was !== s.v) setTimeout(() => $('#' + s.v).focus({ preventScroll: true }), 30);
    if (s.v === 'home' && was !== 'home' && from) setTimeout(() => from.closest('button') && from.closest('button').focus({ preventScroll: true }), 30);
  }

  /* ---- order steps ---- */
  let at = 0;
  const err = (m, el) => { $('#err').textContent = m || ''; $('#err').hidden = !m; $$('.bad').forEach(x => x.classList.remove('bad')); if (el) { el.classList.add('bad'); if (el.matches('input')) el.focus(); el.scrollIntoView({ block: 'nearest' }); } };
  function step(n) {
    const dir = n >= at ? 1 : -1, moved = n !== at; at = n;
    $$('[data-step]').forEach(e => { e.hidden = +e.dataset.step !== n; if (!e.hidden && moved && !calm) { e.style.setProperty('--d', dir); e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } });
    $('#count').textContent = `خطوة ${n} من 4`; $('#prog').style.transform = `scaleX(${n / 4})`; $('#foot').hidden = n === 4; if (moved) $('#body').scrollTop = 0; err('');
    const g = gift(st.gift); $$('[name=gift]').forEach(x => x.checked = x.value === st.gift);
    if (g) { $('#mtxt').textContent = g.n; $('#mimg').innerHTML = `<img class="art" src="3d/${g.id}.webp" alt="" width="960" height="560">`; }
    if (n === 4) part(st.part);
  }
  const order = id => { if (id) { st.gift = id; save(); } at = 0; go({ v: 'order', step: id ? 2 : 1 }); };
  $$('[data-order]').forEach(b => b.onclick = () => { from = null; order(); });
  $$('[data-back]').forEach(b => b.onclick = back);
  $('#grid').onclick = e => { const b = e.target.closest('[data-gift]'); if (b && b.dataset.gift === 'other') { from = null; order('other'); } else if (b) { from = b.querySelector('.toy'); go({ v: 'look', g: b.dataset.gift }); } };
  $('#take').onclick = () => order(now().g);
  $('#mine').onclick = () => { if ((stack[stack.length - 2] || {}).step === 1) back(); else go({ v: 'order', step: 1 }); };
  // choosing a picture is the answer: go straight on
  let pickT, finger = false; const pick = $('#pick');
  pick.addEventListener('pointerdown', () => finger = true); pick.addEventListener('keydown', () => finger = false);
  pick.addEventListener('click', e => { if (!e.target.matches('input')) return; st.gift = e.target.value; save(); clearTimeout(pickT); if (finger) pickT = setTimeout(() => { if (now().v === 'order' && now().step === 1) go({ v: 'order', step: 2 }); }, 260); });

  $('#her').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#me').focus(); } };
  $('#f').onsubmit = e => {
    e.preventDefault(); save(); const n = now().step;
    if (n === 1) { if (!st.gift) return err('دوس على الشكل اللي عايزه.'); clearTimeout(pickT); return go({ v: 'order', step: 2 }); }
    if (n === 2) { if (!st.her) return err('اكتب اسمها.', $('#her')); if (!st.me) return err('اكتب اسمك.', $('#me')); document.activeElement.blur(); return go({ v: 'order', step: 3 }); }
    if (n === 3) { if (!shot) return err('ارفع صورة التحويل عشان نكمّل.', $('#shotbox')); st.part = 1; st.code = st.code || 'L' + Date.now().toString(36).slice(-5).toUpperCase(); save(); go({ v: 'order', step: 4 }); }
  };

  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0'; $('#order').append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* blocked */ } a.remove(); return ok; } };
  $('#copy').onclick = async () => { const ok = await copy(cfg.payNumber), b = $('#copy'); b.textContent = ok ? 'اتنسخ' : 'دوس مطوّل على الرقم'; clearTimeout(b.t); b.t = setTimeout(() => b.textContent = 'انسخ', 2200); };
  $('#shot').onchange = e => {
    const f = e.target.files[0]; if (!f) return; e.target.blur();
    if (!f.type.startsWith('image/')) { e.target.value = ''; return err('الملف ده مش صورة. اختار صورة التحويل.', $('#shotbox')); }
    shot = f; if (prev) URL.revokeObjectURL(prev); const p = $('#pv'); p.onload = () => { p.hidden = false; $('#shotbox').classList.add('has'); }; p.onerror = () => p.hidden = true; p.src = prev = URL.createObjectURL(f); $('#shott').textContent = 'تمام، الصورة جاهزة. دوس لو عايز تغيّرها'; err('');
  };

  /* ---- sending: the text opens in the right chat, then the picture goes into the same chat ---- */
  const text = () => [`طلب جديد من ${cfg.brand}`, `رقم الطلب: ${st.code}`, `الشكل: ${gift(st.gift).n}`, `اسمها: ${st.her}`, `اسمي: ${st.me}`, st.why && `المناسبة: ${st.why}`, `حوّلت ${cfg.price} على ${cfg.payNumber}، وصورة التحويل في الرسالة الجاية.`].filter(Boolean).join('\n');
  const canShare = () => { try { return !!shot && matchMedia('(pointer:coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [shot] }); } catch { return false; } };
  const canCopy = () => !!shot && !matchMedia('(pointer:coarse)').matches && !!self.ClipboardItem;
  function part(n) {
    st.part = n; save(); [1, 2, 3].forEach(i => $('#a' + i).hidden = i !== n); $('#body').scrollTop = 0;
    $('.top').classList.toggle('done', n === 3);
    if (n === 1) { $('#msg').textContent = text(); $('#wa').href = waLink(text()); inApp ? $('#wa').removeAttribute('target') : $('#wa').target = '_blank'; $('#nowat').hidden = true; }
    if (n === 2) { const s = canShare(), c = canCopy(); $('#img').hidden = !s && !c; $('#img').textContent = s ? 'ابعت الصورة' : 'انسخ الصورة'; $('#imgt').hidden = true; $('#a2t').textContent = s ? 'دوس على الزرار واختار واتساب، وبعدها نفس الشات اللي بعتّ فيه الطلب.' : c ? 'انسخ الصورة، والصقها في نفس الشات وابعتها.' : 'في نفس الشات، دوس على علامة المشبك واختار صورة التحويل وابعتها.'; }
    if (n === 3) $('#code').textContent = st.code;
  }
  $('#wa').onclick = () => setTimeout(() => part(2), 700);
  $('#nowa').onclick = async () => { const ok = await copy(text()), t = $('#nowat'); t.innerHTML = `${ok ? 'الرسالة اتنسخت. ' : 'انسخ الرسالة اللي فوق. '}افتح واتساب وابعتها للرقم <bdi dir="ltr">+${phone}</bdi>، ومعاها صورة التحويل.`; t.hidden = false; };
  const say = t => { $('#imgt').textContent = t; $('#imgt').hidden = false; };
  $('#img').onclick = async () => {
    if (canShare()) { try { await navigator.share({ files: [shot] }); say('لو الصورة ظهرت في الشات، دوس «بعتّها خلاص».'); } catch (x) { if (x.name !== 'AbortError') say('افتح الشات وابعت الصورة من علامة المشبك.'); } return; }
    try { const png = (async () => { const b = await createImageBitmap(shot), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); return new Promise(r => c.toBlob(r, 'image/png')); })(); await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); say('الصورة اتنسخت. الصقها في الشات وابعتها.'); } catch { say('افتح الشات وابعت الصورة من علامة المشبك.'); }
  };
  $('#fin').onclick = () => part(3);
  $('#re').onclick = () => part(1);
  $('#home2').onclick = () => { st.code = ''; st.part = 1; st.gift = ''; shot = null; $('#shot').value = ''; $('#pv').hidden = true; $('#shotbox').classList.remove('has'); $('#shott').textContent = 'اختار الصورة'; save(); from = null; home(); scrollTo(0, 0); };

  // came back after a refresh in the middle of sending
  if (st.code && st.part > 1 && gift(st.gift)) { at = 0; go({ v: 'order', step: 4 }); }

  /* ---- home: the bottom button shows once the first one is gone ---- */
  new IntersectionObserver(([e]) => $('#bar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#cta'));
  window.siteReady = true;
})();
