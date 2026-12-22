/* The Kins products menu, copied from Kinsmusic (kinsppl/music: kins-switcher.tsx and bottom-sheet.tsx).
   The logo sits in a glass pill, top left. Phones: a glass sheet from the bottom. 768px and wider: a dropdown.
   Every Kins site shows the same family and leaves itself out: Kinsmusic shows Kinspuzzle here, Kinspuzzle shows Kinsmusic. */
{
const PRODUCTS = [
  { name: 'Kinsppl', href: 'https://kinsppl.com/' },
  { name: 'Kinshop', href: 'https://shop.kinsppl.com/' },
  { name: 'Kinsocial', href: 'https://social.kinsppl.com/' },
  { name: 'Kinsmusic', href: 'https://music.kinsppl.com/' },
  { name: 'Kinscoin', href: 'https://coin.kinsppl.com/' },
  { name: 'Kinship', href: 'https://kinship.kinsppl.com/' },
];
/* Stand-in shapes until the real 3D logos arrive. The same set as Kinsmusic, plus the music note. */
const ball = (id, cx, cy, r, a, b) => `<defs><radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
const SHAPES = {
  Kinsppl: ball('kp-a', 22, 24, 11, '#8fb2ff', '#1d3f9a') + ball('kp-b', 40, 27, 9, '#c3d4ff', '#3b62c4') + grad('kp-c', '#4f77e0', '#14307e') + '<path d="M6 54c0-10 7.5-17 16-17s16 7 16 17z" fill="url(#kp-c)"/><path d="M30 54c1-8 5.5-13.5 10-13.5S53 46 54 54z" fill="#5b80dc" opacity=".9"/>',
  Kinshop: grad('ks-a', '#ff9fc3', '#b8285c') + '<path d="M21 22v-4a9 9 0 0 1 18 0v4" fill="none" stroke="#8f1f49" stroke-width="3.5" stroke-linecap="round"/><rect x="10" y="20" width="40" height="34" rx="9" fill="url(#ks-a)"/><rect x="15" y="24" width="30" height="7" rx="3.5" fill="#fff" opacity=".35"/>',
  Kinsocial: grad('ko-a', '#7fe0be', '#0f6e56') + '<path d="M30 8c13.8 0 24 8.7 24 20s-10.2 20-24 20c-2.6 0-5-.3-7.3-.9L12 53l2.6-10.2C9.4 39.2 6 34 6 28 6 16.7 16.2 8 30 8z" fill="url(#ko-a)"/><circle cx="20" cy="28" r="3.2" fill="#fff"/><circle cx="30" cy="28" r="3.2" fill="#fff"/><circle cx="40" cy="28" r="3.2" fill="#fff"/><ellipse cx="24" cy="16" rx="9" ry="3.5" fill="#fff" opacity=".35"/>',
  Kinspuzzle: grad('kz-a', '#b3adff', '#4a40b0') + '<path d="M10 18h12a6 6 0 1 1 12 0h12v12a6 6 0 1 1 0 12v12H10z" fill="url(#kz-a)" stroke="#3c3489" stroke-width="1" stroke-linejoin="round"/><path d="M14 22h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>', // not in this site's menu; kept so the set matches
  Kinscoin: grad('kc-a', '#b8730e', '#7a4806') + '<ellipse cx="30" cy="33" rx="23" ry="23" fill="url(#kc-a)"/>' + ball('kc-b', 30, 30, 23, '#ffe39a', '#d99a1e') + '<circle cx="30" cy="30" r="16.5" fill="none" stroke="#b9800f" stroke-width="2" opacity=".7"/><text x="30" y="37" text-anchor="middle" font-size="20" font-weight="700" fill="#a46a08" font-family="Georgia, serif">k</text>',
  Kinship: '<defs><radialGradient id="kf-a" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd0a1"/><stop offset="1" stop-color="#e8720c"/></radialGradient></defs><circle cx="17.5" cy="11.5" r="7.5" fill="url(#kf-a)"/><defs><radialGradient id="kf-b" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffb27a"/><stop offset="1" stop-color="#c2570c"/></radialGradient></defs><circle cx="42.5" cy="11.5" r="7.5" fill="url(#kf-b)"/><defs><linearGradient id="kf-c" gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="36" y2="56"><stop offset="0" stop-color="#ffb066"/><stop offset="1" stop-color="#e8720c"/></linearGradient></defs><defs><linearGradient id="kf-d" gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="36" y2="56"><stop offset="0" stop-color="#ff9450"/><stop offset="1" stop-color="#b34700"/></linearGradient></defs><path d="M30 56C16 47.500 6 39.500 6 31c0-6.500 5-10.500 11-10.500 6 0 10.500 3.500 13 8.500z" fill="url(#kf-c)"/><path d="M30 56c14-8.500 24-16.500 24-25 0-6.500-5-10.500-11-10.500-6 0-10.500 3.500-13 8.500z" fill="url(#kf-d)"/><path d="M11 30c.5-3 2.500-4.700 5.500-5" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".5"/>', // two people whose bodies join into one heart
  Kinsmusic: grad('km-a', '#5f86e8', '#0b2264') + '<path d="M20 43V15.500c0-1.700 1.100-3.200 2.800-3.600l23-5.700c2.300-.6 4.200 1 4.200 3.300V37h-7V19.500l-16 4V43z" fill="url(#km-a)"/><path d="M22.500 15.200l24-6" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".4"/>' + ball('km-b', 18, 45, 9.5, '#8fb2ff', '#14307e') + ball('km-c', 41, 39, 9.5, '#8fb2ff', '#14307e'),
};
const grid = () => `<nav class="kins" aria-label="Kins products">${PRODUCTS.map(p => `<a href="${p.href}"><svg viewBox="0 0 60 60" aria-hidden="true">${SHAPES[p.name]}</svg><span>${p.name}</span></a>`).join('')}</nav>`;

const pill = document.getElementById('logo'), sheet = document.getElementById('kinsSheet'), drop = document.getElementById('kinsDrop'), wide = matchMedia('(min-width: 768px)');
const calmly = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const closeDrop = () => { drop.hidden = true; drop.innerHTML = ''; pill.setAttribute('aria-expanded', 'false') };
const closeSheet = () => sheet.open && sheet.close();
pill.addEventListener('click', () => {
  if (wide.matches) { if (!drop.hidden) return closeDrop(); const r = pill.getBoundingClientRect(); drop.style.top = r.bottom + 10 + 'px'; drop.style.left = r.left + 'px'; drop.innerHTML = grid(); drop.hidden = false; pill.setAttribute('aria-expanded', 'true'); return }
  sheet.querySelector('.kinsBody').innerHTML = grid(); sheet.showModal(); sheet.focus({ preventScroll: true }); pill.setAttribute('aria-expanded', 'true');
  if (!calmly()) sheet.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
});
sheet.addEventListener('close', () => { sheet.querySelector('.kinsBody').innerHTML = ''; pill.setAttribute('aria-expanded', 'false') });
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) closeSheet() });
document.addEventListener('pointerdown', e => { if (!drop.hidden && !drop.contains(e.target) && !pill.contains(e.target)) closeDrop() });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drop.hidden) closeDrop() });
wide.addEventListener('change', () => { closeDrop(); closeSheet() }); // the phone turned: start again in the right shape

/* Drag the top of the sheet down to close it. */
const top = sheet.querySelector('.kinsTop'); let drag = null;
const settle = (to, done) => { sheet.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)'; sheet.style.transform = to; setTimeout(() => { sheet.style.transition = ''; done && done(); sheet.style.transform = '' }, 230) };
top.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { y: e.clientY, t: performance.now(), dy: 0 }; try { top.setPointerCapture(e.pointerId) } catch {} });
top.addEventListener('pointermove', e => { if (!drag) return; drag.dy = Math.max(0, e.clientY - drag.y); sheet.style.transition = 'none'; sheet.style.transform = `translateY(${drag.dy}px)` });
top.addEventListener('pointerup', () => { const d = drag; drag = null; if (!d) return; const fast = d.dy / Math.max(1, performance.now() - d.t) > .5; d.dy > 110 || (fast && d.dy > 30) ? settle('translateY(100%)', closeSheet) : settle('translateY(0)') });
top.addEventListener('pointercancel', () => { if (drag) { drag = null; settle('translateY(0)') } });
}
