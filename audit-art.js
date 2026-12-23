/* WahalaVerse — the Auditor: the brand mascot drawn in code as an extruded "3D" SVG with
   exaggerated expressions. No image files, so it is ~3 KB gzipped, sharp at any size, and
   can be painted straight into the canvas share cards.
   Exposes window.WahalaArt / module.exports.  mascot(face, {size}) -> SVG string. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WahalaArt = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const INK = '#0b1020';
  // Three-humped "W" speech bubble, traced from the logo's silhouette.
  const BODY = 'M62 112C64 52 146 40 154 96C172 40 262 38 268 96C286 46 376 62 370 134C366 206 352 292 276 298C246 300 224 292 212 280C190 282 160 292 128 324C116 336 98 330 102 314L110 278C58 272 46 238 50 200Z';
  const eye = (x, y, rx, ry, px, py) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="7"/><ellipse cx="${x + px}" cy="${y + py}" rx="${rx * 0.42}" ry="${ry * 0.42}" fill="${INK}"/><circle cx="${x + px - rx * 0.13}" cy="${y + py - ry * 0.15}" r="${rx * 0.13}" fill="#fff"/>`;
  const line = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w || 12}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mouth = (d, inner) => `<path d="${d}" fill="${INK}"/>${inner || ''}`;
  const tear = (x, y, s) => `<path d="M${x} ${y}c${-16 * s} ${24 * s} ${-16 * s} ${40 * s} 0 ${40 * s}s${16 * s} ${-16 * s} 0 ${-40 * s}z" fill="#6fd6ff" stroke="${INK}" stroke-width="5"/>`;
  const heart = (x, y, s, r) => `<path transform="translate(${x} ${y}) scale(${s}) rotate(${r || 0})" d="M0 12C-26 -14 -10 -34 0 -18C10 -34 26 -14 0 12Z" fill="#ff4f7b" stroke="${INK}" stroke-width="4"/>`;
  const TONGUE = '#ff6f8b';

  const F = {
    smirk: () => line('M140 116L190 126') + line('M246 112Q272 90 304 104') + eye(168, 156, 25, 25, 9, 2) + eye(276, 148, 27, 29, 10, 2) + `<path d="M138 146Q168 124 198 148L198 130L138 128Z" fill="#c9f63f"/>` + line('M176 226Q226 246 284 202', 13) + line('M278 192Q292 196 292 210', 9),
    side: () => line('M136 122L196 122') + line('M244 118L306 112') + eye(166, 158, 28, 26, -14, 3) + eye(276, 154, 28, 26, -14, 3) + `<path d="M132 152H200V126H132Z M242 148H310V122H242Z" fill="#c3f337"/>` + line('M136 152H198', 8) + line('M246 148H308', 8) + line('M186 230Q222 216 262 232', 13),
    sus: () => line('M136 104L196 130', 14) + line('M308 96L250 128', 14) + eye(168, 160, 26, 17, 6, 0) + eye(276, 158, 26, 17, 6, 0) + line('M178 234Q200 218 222 234T268 230', 12)
      + `<g transform="translate(276 158)"><circle r="50" fill="#bfeaff" fill-opacity=".25" stroke="${INK}" stroke-width="12"/><circle r="50" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-dasharray="50 270" stroke-dashoffset="-190"/><path d="M36 38L84 96" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M42 45L84 96" stroke="#ff8a3d" stroke-width="10" stroke-linecap="round"/></g>`,
    shock: () => line('M132 92Q160 66 190 84') + line('M252 80Q284 60 312 86') + eye(162, 146, 36, 42, 0, 2) + eye(282, 142, 36, 42, 0, 2) + mouth('M190 236C190 196 256 194 256 236C256 292 190 294 190 236Z', `<ellipse cx="223" cy="258" rx="21" ry="15" fill="${TONGUE}"/>`),
    laugh: () => line('M132 158L166 134L198 158') + line('M248 154L280 130L312 154') + mouth('M146 188Q224 210 304 184C300 262 262 284 226 284C186 284 150 256 146 188Z', `<path d="M162 196Q224 212 290 193L286 210Q224 226 166 212Z" fill="#fff"/><path d="M186 264Q224 228 266 262Q246 280 226 280Q204 280 186 264Z" fill="${TONGUE}"/>`) + tear(114, 150, 0.8) + tear(332, 144, 0.8),
    cry: () => line('M134 122L186 104') + line('M312 116L262 102') + eye(166, 154, 28, 30, 0, 8) + eye(278, 150, 28, 30, 0, 8) + `<path d="M146 178Q138 236 144 288H176Q170 232 184 180Z" fill="#6fd6ff" opacity=".92"/><path d="M262 176Q272 232 268 290H298Q306 228 298 174Z" fill="#6fd6ff" opacity=".92"/>` + mouth('M184 254C188 206 254 204 260 252Q222 232 184 254Z', ''),
    rage: () => line('M128 104L196 136', 17) + line('M316 96L250 134', 17) + eye(168, 162, 27, 23, 6, 2) + eye(278, 158, 27, 23, -6, 2) + mouth('M160 218Q222 196 288 214L280 268Q222 254 168 272Z', `<path d="M172 224Q222 206 278 222L276 236Q222 222 174 240Z M174 254Q222 240 276 252L274 262Q222 250 174 266Z" fill="#fff"/>`) + `<g stroke="#ff3d5e" stroke-width="9" stroke-linecap="round" fill="none"><path d="M330 82q14 6 12 22M346 66q20 12 18 34"/></g>` + `<g fill="#fff" opacity=".9"><circle cx="58" cy="66" r="15"/><circle cx="40" cy="48" r="11"/><circle cx="388" cy="60" r="15"/><circle cx="406" cy="42" r="11"/></g>`,
    love: () => heart(166, 160, 1.9, -8) + heart(280, 154, 1.9, 8) + mouth('M172 206Q224 224 278 202C276 250 252 266 226 266C198 266 176 246 172 206Z', `<path d="M196 252Q226 226 256 250Q242 262 226 262Q210 262 196 252Z" fill="${TONGUE}"/>`) + heart(66, 60, 1, -20) + heart(384, 44, 1.2, 18),
    money: () => ['168 154', '280 150'].map((p) => `<g transform="translate(${p})"><circle r="37" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M-13 18V-18L13 18V-18M-22 -5H22M-22 7H22" fill="none" stroke="#12894a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('') + mouth('M168 212Q224 226 282 208C278 246 252 256 228 256C200 256 174 246 168 212Z', '') + `<path d="M204 246V290Q226 306 248 290V244Q226 260 204 246Z" fill="${TONGUE}" stroke="${INK}" stroke-width="6"/>`,
    dead: () => line('M142 130L192 180M192 130L142 180', 14) + line('M254 126L304 176M304 126L254 176', 14) + mouth('M176 226Q224 206 274 222L270 244Q224 232 180 248Z', '') + `<path d="M232 236V274Q250 286 266 270V234Z" fill="${TONGUE}" stroke="${INK}" stroke-width="6"/>` + `<g transform="rotate(8 220 26)"><ellipse cx="220" cy="22" rx="62" ry="15" fill="none" stroke="#ffe56b" stroke-width="10"/></g>`,
    ghost: () => line('M140 150Q168 172 196 150', 12) + line('M250 146Q278 168 306 146', 12) + `<ellipse cx="224" cy="230" rx="15" ry="19" fill="${INK}"/>` + `<g font-family="'Bowlby One',Impact,sans-serif" fill="#dcd6ff" stroke="${INK}" stroke-width="5" paint-order="stroke"><text x="318" y="74" font-size="46">z</text><text x="354" y="44" font-size="36">z</text><text x="384" y="22" font-size="26">z</text></g>`,
    judge: () => line('M134 118L194 128', 13) + line('M310 110L252 124', 13) + eye(168, 156, 25, 25, 0, 4) + eye(278, 152, 25, 25, 0, 4) + mouth('M176 232Q224 206 274 228Q224 222 176 232Z', '') + line('M176 232Q224 208 274 228', 12)
      + `<g fill="#f6efe0" stroke="${INK}" stroke-width="7">${[[72, 214], [68, 172], [74, 130], [100, 92], [140, 66], [184, 52], [230, 50], [276, 54], [318, 74], [350, 106], [366, 146], [366, 188], [360, 228]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="27"/>`).join('')}</g><g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity=".55">${[[72, 214], [68, 172], [74, 130], [100, 92], [140, 66], [184, 52], [230, 50], [276, 54], [318, 74], [350, 106], [366, 146], [366, 188], [360, 228]].map(([x, y]) => `<path d="M${x - 9} ${y + 3}a9 9 0 1 1 9 9"/>`).join('')}</g>`,
  };
  // Small evidence props shown on each question card (viewBox 0 0 80 80).
  const o = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;
  const PROPS = {
    mic: `<g transform="rotate(28 40 40)"><rect x="33" y="34" width="14" height="38" rx="5" fill="#8d7bff" ${o}/><circle cx="40" cy="22" r="15" fill="#dcd6ff" ${o}/><path d="M28 18H52M27 26H53" fill="none" ${o} stroke-width="3"/></g>`,
    gavel: `<g transform="rotate(-32 40 36)"><rect x="36" y="34" width="9" height="40" rx="4" fill="#e6a15a" ${o}/><rect x="16" y="14" width="48" height="24" rx="5" fill="#b86b34" ${o}/><path d="M26 14V38M54 14V38" ${o}/></g><rect x="6" y="66" width="34" height="9" rx="4" fill="#b86b34" ${o}/>`,
    phone: `<g transform="rotate(-10 40 40)"><rect x="20" y="5" width="40" height="70" rx="8" fill="#2c2a52" ${o}/><rect x="26" y="14" width="28" height="48" rx="2" fill="#bfeaff"/><path d="M31 24H46M31 33H50" fill="none" ${o}/></g><circle cx="59" cy="16" r="13" fill="#ff4f86" ${o}/><path d="M59 9V17M59 22V22.2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    banana: `<path d="M40 30C30 44 18 54 6 58C12 68 30 66 39 54C46 68 64 72 75 62C62 57 52 46 47 31C48 22 46 14 42 8L35 11C39 17 41 23 40 30Z" fill="#ffd84d" ${o}/><path d="M40 32C39 42 39 48 39 54" fill="none" ${o}/>`,
    heart: `<path d="M40 72C8 50 4 30 14 18C24 8 36 14 40 24C44 14 56 8 66 18C76 30 72 50 40 72Z" fill="#ff4f86" ${o}/><path d="M40 24L32 37L46 45L37 58" fill="none" ${o}/>`,
    pot: `<path d="M12 36H68L63 66Q61 72 54 72H26Q19 72 17 66Z" fill="#7b7896" ${o}/><path d="M4 42H12M68 42H76M8 33H72" fill="none" ${o}/><path d="M30 26Q24 19 31 12M46 26Q40 19 47 12" fill="none" ${o}/>`,
    horn: `<path d="M12 32L56 10V62L12 46Z" fill="#ff8a3d" ${o}/><path d="M20 49L25 68H35L31 53" fill="#ffd34d" ${o}/><path d="M66 24L74 18M68 36H77M66 48L74 54" fill="none" ${o}/>`,
    clock: `<circle cx="40" cy="42" r="28" fill="#fff" ${o}/><path d="M40 26V42L52 50" fill="none" ${o}/><path d="M14 20L24 11M66 20L56 11" fill="none" ${o} stroke-width="8"/>`,
    cash: `<g transform="rotate(-12 40 40)"><rect x="6" y="22" width="66" height="38" rx="5" fill="#9fdc1f" ${o}/><circle cx="39" cy="41" r="12" fill="#e6ff6b" ${o}/><path d="M35 47V35L43 47V35M32 41H46" fill="none" ${o} stroke-width="3"/></g>`,
    zip: `<ellipse cx="40" cy="40" rx="34" ry="21" fill="#ff7a9c" ${o}/><path d="M8 40H72M18 33V47M28 33V47M38 33V47M48 33V47" fill="none" ${o}/><rect x="55" y="34" width="12" height="22" rx="4" fill="#ffd34d" ${o}/>`,
    moon: `<path d="M50 8A33 33 0 1 0 72 52A27 27 0 0 1 50 8Z" fill="#ffd84d" ${o}/><path d="M62 14H74L62 28H74" fill="none" ${o}/>`,
    cup: `<path d="M22 10H58V30Q58 48 40 48Q22 48 22 30Z" fill="#ffd34d" ${o}/><path d="M22 16H9Q9 34 24 35M58 16H71Q71 34 56 35M40 48V62M26 70H54V62H26Z" fill="none" ${o}/><path d="M26 62H54V71H26Z" fill="#b86b34" ${o}/>`,
    sun: `<circle cx="40" cy="42" r="17" fill="#ffd84d" ${o}/><path d="M40 8V15M40 69V76M6 42H13M67 42H74M16 18L21 23M64 18L59 23M16 66L21 61M64 66L59 61" fill="none" ${o}/>`,
    lamp: `<path d="M26 10L62 26L44 46L18 30Z" fill="#ff4f86" ${o}/><path d="M20 42L6 72H50L42 48Z" fill="#fff3a8" fill-opacity=".85"/><path d="M50 20L72 40V70M56 72H78" fill="none" ${o}/>`,
  };
  const prop = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" aria-hidden="true" focusable="false">${PROPS[name] || PROPS.gavel}</svg>`;
  const FACES = Object.keys(F);

  function mascot(face, opt) {
    const o = opt || {}, f = F[face] || F.smirk, u = 'm' + face;
    const pale = face === 'ghost', hot = face === 'rage';
    const [c1, c2, c3, s1, s2] = pale ? ['#f4f1ff', '#dcd6ff', '#b9aef2', '#7d70c4', '#584c9c'] : hot ? ['#ffd34d', '#ff8a3d', '#ff5a3d', '#b52a2a', '#7c1a2b'] : ['#e6ff6b', '#c5f53a', '#9fdc1f', '#4f9410', '#35700a'];
    let depth = '';
    for (let i = 9; i >= 1; i--) depth += `<path d="${BODY}" transform="translate(${i * 2.4} ${i * 2.2})" fill="${i > 5 ? s2 : s1}"/>`;
    const size = o.size ? ` width="${o.size}" height="${Math.round(o.size * 370 / 440)}"` : '';
    // eyelids in smirk/side are painted body-green; recolour is not needed for those faces.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 440 370"${size} aria-hidden="true" focusable="false"><defs><linearGradient id="${u}g" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".45" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs>${depth}<path d="${BODY}" fill="url(#${u}g)"/><g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="9" opacity=".55"><path d="M80 104Q86 78 108 76"/><path d="M186 82Q198 64 218 64"/><path d="M298 88Q312 74 330 82"/></g><g class="aud-face">${f()}</g></svg>`;
  }
  const dataUrl = (face, size) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mascot(face, { size: size || 440 }));
  return { FACES, PROPS: Object.keys(PROPS), mascot, prop, dataUrl };
});
