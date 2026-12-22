const S = (b, v = 48) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${b}</svg>`;
const K = 'stroke="#2b1a24" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const F = `fill="none" ${K}`;
export const I = {
  heart: S(`<path ${K} fill="#e2412f" d="M24 41C8 30 5 22 7 15c3-8 13-8 17 0 4-8 14-8 17 0 2 7-1 15-17 26z"/>`),
  star: S(`<path ${K} fill="#ffc53d" d="M24 5l6 12 13 2-9.5 9 2.3 13L24 35l-11.8 6 2.3-13L5 19l13-2z"/>`),
  pause: S('<path fill="#2b1a24" d="M13 10h8v28h-8zM27 10h8v28h-8z"/>'),
  shoe: S(`<path ${K} fill="#e2412f" d="M6 16c4 3 8 3 11 0l6 8c5 4 12 4 18 7 2 2 2 4 1 6H6z"/><path ${K} fill="#fff" d="M5 33h38v6H5z"/><path ${F} d="M20 23l4-3M25 27l3-3"/>`),
  back: S(`<path ${F} stroke-width="5" d="M29 10L14 24l15 14"/>`),
  lock: S(`<rect ${K} x="10" y="21" width="28" height="21" rx="5" fill="#ffc53d"/><path ${F} stroke-width="4" d="M16 21v-6a8 8 0 0116 0v6"/>`),
  box: S(`<path ${K} fill="#c98f56" d="M7 17l17-7 17 7v20l-17 7-17-7z"/><path ${F} d="M7 17l17 7 17-7M24 24v20"/>`),
  door: S(`<rect ${K} x="11" y="5" width="26" height="38" rx="3" fill="#e2412f"/><rect ${K} x="17" y="11" width="14" height="10" rx="2" fill="#ffe08a"/><circle cx="32" cy="27" r="2.5" fill="#ffc53d"/>`),
  marbles: S(`<circle ${K} cx="16" cy="30" r="9" fill="#4e8fe0"/><circle ${K} cx="33" cy="32" r="8" fill="#e2412f"/><circle ${K} cx="25" cy="15" r="8" fill="#ffc53d"/>`),
  paint: S(`<path ${F} d="M12 17C12 3 36 3 36 17"/><path ${K} fill="#c9d4da" d="M10 17h28l-3 25H13z"/><path ${K} fill="#e34f9a" d="M10 17h28l-1 7c-3 0-3 7-6 7s-2-6-5-6-3 11-6 11-2-12-9-12z"/>`),
  glue: S(`<rect ${K} x="5" y="17" width="38" height="22" rx="3" fill="#b9824a"/><path ${K} fill="#e6f08c" d="M13 25c2-6 10-4 13-3s10-1 10 5-7 7-13 7-12-3-10-9z"/>`),
  string: S(`<path ${K} fill="#a9653a" d="M5 8h7v34H5zM36 8h7v34h-7z"/><path ${F} stroke="#e2412f" stroke-width="4" d="M12 31q12 5 24 0"/><path ${K} fill="#ffc53d" d="M20 34h8l2 8H18z"/>`),
  ice: S(`<path ${K} fill="#aee6ff" d="M6 30l8-12 13-4 13 8 3 11-13 8-16-1z"/><path stroke="#fff" stroke-width="3" stroke-linecap="round" d="M17 25l6-4M25 32l8-5"/>`),
  nails: S(`<path ${K} fill="#cfd8dd" d="M9 31l3-20 3 20zM21 31l3-20 3 20zM33 31l3-20 3 20z"/><rect ${K} x="4" y="30" width="40" height="9" rx="2" fill="#a9653a"/>`),
  bear: S(`<path ${K} fill="#8b959e" d="M5 33C5 10 43 10 43 33l-5-6-4 7-5-8-5 8-5-8-5 8-4-7z"/><rect ${K} x="5" y="34" width="38" height="7" rx="3" fill="#5b626b"/>`),
  zapper: S(`<ellipse ${K} cx="24" cy="38" rx="19" ry="6" fill="#5fb8e8"/><rect ${K} x="9" y="18" width="26" height="18" rx="6" fill="#e2e8ea"/><path ${K} fill="#c98f56" d="M15 18v-6h14v6z"/><path ${K} fill="#ffd84a" d="M39 5l-8 12h6l-3 11 10-14h-6z"/>`),
  saw: S(`<path ${K} fill="#cfd8dd" d="M24 4l4 6 7-3 1 8 8 1-3 7 5 5-7 4 1 8-8-1-4 6-5-5-7 3-2-7-8-2 4-7-5-5 7-4 0-8 8 1z"/><circle ${K} cx="23" cy="24" r="6" fill="#e2412f"/>`),
  rake: S(`<path ${F} stroke="#a9653a" stroke-width="5" d="M8 41L31 17"/><path ${F} stroke-width="3.5" d="M23 9l16 16M25 11l5-5M30 16l5-5M35 21l5-5M39 25l5-5"/>`),
  banana: S(`<path ${K} fill="#ffd84a" d="M22 7h6l1 9c8 2 13 9 15 18-6 0-10-4-13-8 1 7 0 12-4 16-5-4-6-10-5-16-3 5-9 9-16 8 1-9 7-16 15-18z"/>`),
  confetti: S(`<path ${K} fill="#e34f9a" d="M6 42l9-23 14 14z"/><path ${K} fill="#ffd84a" d="M13 24l11 11-6 3-8-8z"/><circle cx="28" cy="12" r="3" fill="#1f8f88"/><circle cx="40" cy="22" r="3" fill="#e2412f"/><path ${F} d="M28 24c0-6 8-4 7-11M33 28c5-2 6 4 10 3"/>`),
  chilli: S(`<circle ${K} cx="24" cy="29" r="15" fill="#e2412f"/><circle ${K} cx="24" cy="29" r="5" fill="#fff3d6"/><path ${F} stroke="#3f8a56" stroke-width="4" d="M24 14c0-5 3-7 7-8"/><path stroke="#ffd84a" stroke-width="3" stroke-linecap="round" d="M14 25l2 3M31 20l3 2M31 38l3-2M16 37l3 2"/>`),
};
export const HOUSE_PIC = [
  '<svg class="pic" viewBox="0 0 200 84"><path fill="#eaf4fb" d="M0 70h200v14H0z"/><path fill="#c77b4c" d="M62 34h76v38H62z"/><path fill="#5b3220" d="M50 38L98 8l52 28-6 6-46-24-42 26z"/><path fill="#eaf4fb" d="M54 33L98 4l48 26-6 3-42-20-38 24z"/><path fill="#ffe08a" d="M72 44h16v14H72zM112 44h16v14h-16z"/><path fill="#e2412f" d="M93 48h14v24H93z"/><path fill="#2b5f63" d="M20 70l14-40 14 40zM158 70l12-34 12 34z"/></svg>',
  '<svg class="pic" viewBox="0 0 200 84"><path fill="#6d8a63" d="M0 70h200v14H0z"/><path fill="#ead9b6" d="M48 40h104v32H48z"/><path fill="#33415f" d="M34 42c14-4 20-12 24-22h84c4 10 10 18 24 22z"/><path fill="#ffe08a" d="M56 48h26v24H56zM118 48h26v24h-26z"/><path stroke="#5b3a2a" stroke-width="2" d="M69 48v24M56 60h26M131 48v24M118 60h26"/><path fill="#a8322a" d="M91 48h18v24H91z"/><circle cx="22" cy="38" r="16" fill="#f6a9c4"/><circle cx="178" cy="36" r="18" fill="#f9c2d6"/><path fill="#5b3a35" d="M20 50h5v22h-5zM176 50h5v22h-5z"/></svg>',
  '<svg class="pic" viewBox="0 0 200 84"><path fill="#d9a36a" d="M0 70h200v14H0z"/><path fill="#e07a3a" d="M44 28h112v44H44z"/><path fill="#fff0cf" d="M40 22h120v8H40zM86 12h28v12H86z"/><path fill="#1f7f86" d="M90 72V50a10 10 0 0120 0v22z"/><path fill="#ffe08a" d="M56 42h18v14H56zM126 42h18v14h-18z"/><path stroke="#3f8a56" stroke-width="9" stroke-linecap="round" fill="none" d="M20 70V34M20 56H9V46M180 70V30M180 52h11V42"/></svg>',
  '<svg class="pic" viewBox="0 0 200 84"><path fill="#ecd6a0" d="M0 70h200v14H0z"/><path fill="#5fc0cf" d="M0 58h40v12H0zM160 58h40v12h-40z"/><path fill="#3f9aa8" d="M46 36h108v30H46z"/><path fill="#f4f0e4" d="M36 36l20-14h90l20 14z"/><path fill="#ffe08a" d="M56 42h30v16H56zM116 42h28v16h-28z"/><path fill="#ee6a4a" d="M93 42h15v24H93z"/><path stroke="#a8794a" stroke-width="5" fill="none" d="M178 70c0-20-2-32-8-46"/><path fill="#2f8450" d="M170 24c-14-8-24-2-28 8 10-6 18-6 28-8zm0 0c8-14 20-12 26-4-10-1-18 0-26 4zm0 0c12 0 18 8 18 18-6-8-10-12-18-18z"/></svg>',
];
