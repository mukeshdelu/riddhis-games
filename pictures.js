"use strict";

/* Colouring pictures. Every shape with data-r can be filled; shapes that share a name fill together. */
const PICTURES = (() => {
  const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" fill="#fff" stroke="#3b1735" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const star = (x, y, r) => {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; p.push(`${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`); }
    return `M${p.join("L")}Z`;
  };
  const heart = (x, y, s) => `M${x} ${y + s}C${x - s * 1.7} ${y - s * 0.2} ${x - s * 0.8} ${y - s * 1.3} ${x} ${y - s * 0.4}C${x + s * 0.8} ${y - s * 1.3} ${x + s * 1.7} ${y - s * 0.2} ${x} ${y + s}Z`;
  const cloud = (x, y, r) => `<path data-r="${r}" d="M${x} ${y}a26 26 0 0 1 8 -50a36 36 0 0 1 66 -8a28 28 0 0 1 30 58Z"/>`;
  const flower = (x, y, r) => `<path fill="none" d="M${x} ${y}V${y + 62}"/>` +
    [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * Math.PI * 0.4; return `<circle data-r="${r}" cx="${(x + 17 * Math.cos(a)).toFixed(1)}" cy="${(y + 17 * Math.sin(a)).toFixed(1)}" r="13"/>`; }).join("") +
    `<circle data-r="${r}c" cx="${x}" cy="${y}" r="10"/>`;

  const hairBack = `<path data-r="hair" d="M300 95C190 95 165 190 175 270C180 340 142 380 160 436C200 456 238 432 250 400H350C362 432 400 456 440 436C458 380 420 340 425 270C435 190 410 95 300 95Z"/>`;
  const head = `
    <path data-r="skin" d="M280 280V330Q300 346 320 330V280Z"/>
    <ellipse data-r="skin" cx="300" cy="205" rx="82" ry="88"/>
    <path data-r="hair" d="M216 226C200 130 250 100 300 100C350 100 400 130 384 226C376 180 348 160 318 150C292 180 236 180 216 226Z"/>
    <path data-r="crown" d="M235 120L222 52L262 84L300 32L338 84L378 52L365 120Q300 98 235 120Z"/>
    <circle data-r="gem" cx="222" cy="48" r="11"/><circle data-r="gem" cx="300" cy="27" r="12"/><circle data-r="gem" cx="378" cy="48" r="11"/>
    <path data-r="gem2" d="${heart(300, 86, 13)}"/>
    <g pointer-events="none">
      <g fill="#3b1735" stroke="none"><ellipse cx="266" cy="214" rx="11" ry="15"/><ellipse cx="334" cy="214" rx="11" ry="15"/></g>
      <g fill="#fff" stroke="none"><circle cx="270" cy="208" r="4.5"/><circle cx="338" cy="208" r="4.5"/></g>
      <path fill="none" stroke-width="4" d="M254 204L244 197M252 213L241 211M346 204L356 197M348 213L359 211M296 234Q300 238 304 234M276 250Q300 274 324 250"/>
      <g fill="#ff9dbb" stroke="none" opacity=".75"><circle cx="245" cy="244" r="13"/><circle cx="355" cy="244" r="13"/></g>
    </g>`;
  const arms = `
    <path data-r="skin" d="M206 358L178 440Q170 470 191 473Q206 473 212 448L242 372Z"/>
    <path fill="none" stroke-width="9" d="M446 318L488 196"/>
    <path data-r="skin" d="M378 378L456 326Q480 306 464 289Q449 277 432 294L362 340Z"/>
    <path data-r="star" d="${star(496, 168, 44)}"/>`;

  const princess = wrap(`
    <rect data-r="sky" x="3" y="3" width="594" height="754" rx="20"/>
    <circle data-r="sun" cx="82" cy="88" r="46"/>
    ${cloud(64, 262, "cloud1")}${cloud(458, 96, "cloud2")}
    <path data-r="grass" d="M3 640Q300 560 597 640V737Q597 757 577 757H23Q3 757 3 737Z"/>
    ${flower(62, 600, "flowerA")}${flower(540, 590, "flowerB")}
    ${hairBack}
    <ellipse data-r="shoe" cx="256" cy="722" rx="32" ry="17"/><ellipse data-r="shoe" cx="344" cy="722" rx="32" ry="17"/>
    ${arms}
    <path data-r="skirt3" d="M255 430Q300 445 345 430C410 500 470 600 490 690Q300 740 110 690C130 600 190 500 255 430Z"/>
    <path data-r="hearts" d="${heart(190, 658, 17)}"/><path data-r="hearts" d="${heart(300, 676, 17)}"/><path data-r="hearts" d="${heart(410, 658, 17)}"/>
    <path data-r="skirt2" d="M255 430Q300 445 345 430C388 480 428 545 446 600${"q-24 34 -48.6 0".repeat(6)}C172 545 212 480 255 430Z"/>
    <path data-r="skirt1" d="M255 430Q300 445 345 430C364 452 380 480 392 510${"q-23 30 -46 0".repeat(4)}C220 480 236 452 255 430Z"/>
    <path data-r="top" d="M242 325Q300 356 358 325L346 432Q300 447 254 432Z"/>
    <ellipse data-r="sleeve" cx="226" cy="346" rx="36" ry="29"/><ellipse data-r="sleeve" cx="374" cy="346" rx="36" ry="29"/>
    <path data-r="bow" d="M300 428C270 400 246 408 250 430C246 452 270 460 300 432C330 460 354 452 350 430C354 408 330 400 300 428Z"/>
    <circle data-r="gem2" cx="300" cy="430" r="11"/>
    ${head}`);

  const mermaid = wrap(`
    <rect data-r="sea" x="3" y="3" width="594" height="754" rx="20"/>
    <path data-r="sand" d="M3 690Q150 640 300 690T597 680V737Q597 757 577 757H23Q3 757 3 737Z"/>
    <path data-r="weed" d="M50 690C20 640 80 610 48 560C40 530 60 510 66 490C76 540 100 560 84 610C74 650 90 670 82 690Z"/>
    <path data-r="weed" d="M520 690C500 640 560 620 530 570C524 540 540 520 548 500C560 550 584 570 566 620C556 650 570 670 562 690Z"/>
    <g><path data-r="fish1" d="M44 200Q84 150 134 200Q84 250 44 200Z"/><path data-r="fish1" d="M134 200L168 170V230Z"/><circle fill="#3b1735" cx="70" cy="194" r="4" pointer-events="none"/></g>
    <g><path data-r="fish2" d="M556 420Q516 370 466 420Q516 470 556 420Z"/><path data-r="fish2" d="M466 420L438 394V446Z"/><circle fill="#3b1735" cx="530" cy="414" r="4" pointer-events="none"/></g>
    <circle data-r="bubble" cx="96" cy="110" r="22"/><circle data-r="bubble" cx="140" cy="62" r="13"/><circle data-r="bubble" cx="452" cy="82" r="16"/><circle data-r="bubble" cx="74" cy="330" r="17"/>
    ${hairBack}${arms}
    <path data-r="skin" d="M250 330Q300 352 350 330L344 440H256Z"/>
    <path data-r="fin" d="M300 622C260 610 190 620 160 712C210 690 262 706 300 676C338 706 390 690 440 712C410 620 340 610 300 622Z"/>
    <path data-r="tail" d="M246 424Q300 452 354 424C378 500 346 580 322 640Q300 660 278 640C254 580 222 500 246 424Z"/>
    <g fill="none" pointer-events="none" stroke-width="4"><path d="M252 490q16 20 32 0q16 20 32 0q16 20 32 0M268 536q16 20 32 0q16 20 32 0M284 582q16 20 32 0"/></g>
    <path data-r="belt" d="M244 420Q300 448 356 420L358 446Q300 474 242 446Z"/>
    <path data-r="top" d="M244 326Q300 352 356 326L348 392Q300 408 252 392Z"/>
    <path data-r="hearts" d="${heart(300, 370, 14)}"/>
    ${head}`);

  const tower = (x, w, y, n) => `
    <path data-r="roof${n}" d="M${x - 16} ${y}L${x + w / 2} ${y - 130}L${x + w + 16} ${y}Z"/>
    <path data-r="flag${n}" d="M${x + w / 2} ${y - 130}V${y - 178}L${x + w / 2 + 46} ${y - 160}L${x + w / 2} ${y - 142}Z"/>
    <rect data-r="tower${n}" x="${x}" y="${y}" width="${w}" height="${640 - y}"/>
    <path data-r="window" d="M${x + w / 2 - 20} ${y + 96}V${y + 54}a20 20 0 0 1 40 0V${y + 96}Z"/>`;
  const castle = wrap(`
    <rect data-r="sky" x="3" y="3" width="594" height="754" rx="20"/>
    ${["#", "b", "c", "d"].map((k, i) => `<path data-r="bow${k}" d="M${-20 + i * 30} 640A${320 - i * 30} ${420 - i * 30} 0 0 1 ${620 - i * 30} 640Z"/>`).join("")}
    ${cloud(20, 120, "cloud1")}${cloud(470, 130, "cloud2")}
    <path data-r="grass" d="M3 610Q300 560 597 610V737Q597 757 577 757H23Q3 757 3 737Z"/>
    ${tower(235, 130, 290, 2)}${tower(100, 110, 380, 1)}${tower(390, 110, 380, 3)}
    <path data-r="wall" d="M170 640V462h32v26h32v-26h34v26h64v-26h34v26h32v-26h32V640Z"/>
    <path data-r="door" d="M250 640V572a50 50 0 0 1 100 0V640Z"/>
    <circle data-r="knob" cx="330" cy="596" r="8"/>
    <path data-r="hearts" d="${heart(300, 508, 15)}"/>
    <path data-r="path" d="M250 640H350L420 757H180Z"/>
    ${flower(80, 660, "flowerA")}${flower(520, 660, "flowerB")}`);

  const side = `
    <path data-r="wing1" d="M290 330C240 170 90 110 50 190C20 270 90 390 290 400Z"/>
    <path data-r="wing2" d="M290 400C150 400 80 480 110 560C150 650 270 590 290 450Z"/>
    <circle data-r="spot1" cx="130" cy="236" r="40"/><circle data-r="spot2" cx="130" cy="236" r="18"/>
    <circle data-r="spot3" cx="212" cy="312" r="26"/>
    <path data-r="hearts" d="${heart(182, 508, 30)}"/>`;
  const butterfly = wrap(`
    <rect data-r="sky" x="3" y="3" width="594" height="754" rx="20"/>
    <circle data-r="sun" cx="300" cy="100" r="50"/>
    <path data-r="grass" d="M3 660Q300 610 597 660V737Q597 757 577 757H23Q3 757 3 737Z"/>
    ${flower(70, 640, "flowerA")}${flower(190, 660, "flowerB")}${flower(410, 660, "flowerC")}${flower(530, 640, "flowerA")}
    ${side}<g transform="translate(600 0) scale(-1 1)">${side}</g>
    <path fill="none" d="M286 262C270 210 240 200 226 214M314 262C330 210 360 200 374 214"/>
    <circle data-r="gem" cx="224" cy="216" r="10"/><circle data-r="gem" cx="376" cy="216" r="10"/>
    <ellipse data-r="body" cx="300" cy="436" rx="27" ry="122"/>
    <circle data-r="face" cx="300" cy="296" r="46"/>
    <g pointer-events="none"><g fill="#3b1735" stroke="none"><circle cx="284" cy="290" r="6"/><circle cx="316" cy="290" r="6"/></g><path fill="none" stroke-width="4" d="M284 308Q300 324 316 308"/></g>`);

  return { princess, mermaid, castle, butterfly };
})();
