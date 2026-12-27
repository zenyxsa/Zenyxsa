// 5×7 lettering. Each number encodes one five-pixel row, left to right.
const font = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,15], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[31,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,17,25,21,19,17,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31], ' ':[0,0,0,0,0,0,0],
  0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 2:[14,17,1,2,4,8,31],
  3:[30,1,1,14,1,1,30], 4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,1,14], '-':[0,0,0,31,0,0,0], '_':[0,0,0,0,0,0,31]
};

export const artCSS = `
@keyframes form {
  0%,60%,100% {opacity:1} 73%,75% {opacity:0} 90% {opacity:1}
}
@keyframes resolve {
  0%,57%,100% {opacity:1} 62%,79% {opacity:0} 82% {opacity:1}
}
@keyframes noise {
  0%,63%,82%,100% {opacity:0} 67%,79% {opacity:1}
}
@keyframes shine {
  0%,7%,34%,78%,85%,100% {opacity:0} 15%,82% {opacity:.95}
}
@keyframes glint { 0%,100% {opacity:.3} 50% {opacity:1} }
.pixels {animation:form 8s linear infinite}
.letter {animation:resolve 8s linear infinite}
.noise {opacity:0; animation:noise 8s linear infinite}
.flare {opacity:0; animation:shine 8s linear infinite}
`;

// Bucket tiles into paths so a browser only animates a few groups.
export function portrait({ grid, palette }) {
  const groups = new Map();
  grid.forEach((row,y) => [...row].forEach((hex,x) => {
    const lane = ((x*17+y*23+x*y*13) % 29) % 9;
    const key = lane + hex;
    const path = groups.get(key) || '';
    groups.set(key,path + `M${x*5} ${y*5}h4.1v4.1h-4.1Z`);
  }));
  return [...groups].map(([k,d]) =>
    `<path class="pixels" style="animation-delay:${Number(k[0])*.14}s" fill="${palette[parseInt(k[1],16)]}" d="${d}"/>`
  ).join('\n');
}

export function lettering(name, x, centerY, width) {
  const glyphs = [...name.toUpperCase()].map(c => {
    if (!font[c]) throw Error('Use A–Z, digits, spaces, _ or - for the pixel name.');
    return font[c];
  });
  const count = glyphs.length*6-1, step = Math.min(width/count, width*.037);
  const pos = centerY - 3.5*step;
  let body = '';
  for(let col=0;col<count;col++) {
    const glyph = glyphs[Math.floor(col/6)];
    const delay = ((col/count)*1.35).toFixed(3)+'s';
    let ink='', noise='';
    for(let row=0;row<7;row++) {
      const tile = `M0 ${row*13}h11.8v11.8H0Z`;
      if(col%6<5 && (glyph[row] & (16 >> (col%6)))) ink += tile;
      const n = (col*37+row*11+(col+3)*(row+13)*17)%59;
      const color = ['#390009','#75000d','#ae0010','#eb0619','#fe5260','#fa8380'][n%6];
      if(n<43) noise += `<path fill="${color}" d="${tile}" style="animation:glint .32s steps(3) -${n*11}ms infinite"/>`;
    }
    body += `<g transform="translate(${col*13},0)">
      <g class="noise" style="animation-delay:${delay}">${noise}</g>
      <g class="letter" style="animation-delay:${delay}">
        <path fill="url(#ruby)" d="${ink}"/>
        <path class="flare" style="animation-delay:${delay}" fill="#ff7477" d="${ink}"/>
      </g></g>\n`;
  }
  return `<defs><linearGradient id="ruby" x2="0" y2="100%"><stop stop-color="#df0013"/><stop offset="1" stop-color="#bc0010"/></linearGradient></defs>
  <g transform="translate(${x},${pos}) scale(${step/13})">${body}</g>`;
}

// Small inline vector marks. No font files, CDNs or icon dependencies.
const marks = {
  JavaScript: `<rect width="36" height="36" fill="#f7e733"/>
    <path d="M18 18v11q0 4-4 4-3 0-4-3M32 21c-2-5-10-4-9 1 .6 3 9 3 9 7 0 5-8 6-10 1" fill="none" stroke="#0d0806" stroke-width="3.2"/>`,
  CSS: `<path fill="#7431a7" d="M2 1H34L31 33 18 36 5 33Z"/>
    <path fill="#120914" d="M8 7H28L26 28 18 31 10 28 9.5 22 14 22 14.5 25 18 26 22 25 22.5 19H10L9.5 15H23L23.5 11.5H8.5Z"/>`,
  HTML: `<path fill="#de4027" d="M2 1H34L31 33 18 36 5 33Z"/>
    <path fill="#130909" d="M8 7H28L27.5 11.5H13L13.4 15H27L25.8 28 18 30.5 10 28 9.5 22 14 22 14.4 25 18 26 22 25 22.5 19.5H9Z"/>`,
  Python: [0,180].map(angle=>`<g transform="rotate(${angle} 18 18)"><path fill="#5294c2" d="M17.8 0C11 0 9 2 9 5v4h9v1.5H5.5C1.8 10.5 0 14 0 19s2.4 8 6.5 8H8v-5.5c0-2.6 2.4-4.4 5-4.4h9c3 0 4.6-1.7 4.6-4.5V5c0-3-2.6-5-8.8-5Z"/><circle cx="13.6" cy="4.2" r="1.65" fill="#10090d"/></g>`).join(''),
  TypeScript: '<rect width="36" height="36" rx="2" fill="#3178c6"/><text x="7" y="31" font-weight="bold" fill="white" font-size="21">TS</text>',
  React: '<circle cx="18" cy="18" r="3.6" fill="#61dafb"/>'+[0,60,120].map(a=>`<ellipse cx="18" cy="18" rx="17" ry="6.5" transform="rotate(${a} 18 18)" stroke="#61dafb" stroke-width="1.75" fill="none"/>`).join(''),
  'Node.js': '<path d="M18 1 33 9v18l-15 8-15-8V9z" fill="#70b85b"/><path d="M12 26V11l12 15V11" stroke="#11070b" stroke-width="3" fill="none"/>'
};

export function icon(name) {
  const symbol = name.replace(/[^a-z0-9]/gi,'').slice(0,2).toUpperCase();
  return Object.hasOwn(marks,name) ? marks[name] :
    `<rect width="36" height="36" rx="5" fill="#610512"/><text x="18" y="25" font-size="19" font-weight="bold" text-anchor="middle" fill="#fff">${symbol}</text>`;
}

export const githubMark = `<path fill="#fbf1f2" d="M12 .6a11.65 11.65 0 0 0-3.68 22.7c.6.11.79-.26.79-.57v-2.25c-3.2.71-3.91-1.39-3.91-1.39-.52-1.38-1.27-1.76-1.27-1.76-1.04-.7.08-.69.08-.69 1.16.09 1.77 1.2 1.77 1.2 1.03 1.78 2.7 1.26 3.36.95.11-.76.4-1.26.73-1.55-2.57-.29-5.28-1.29-5.28-5.77 0-1.26.44-2.29 1.19-3.1-.12-.3-.52-1.49.11-3.1 0 0 .98-.31 3.22 1.18a11.2 11.2 0 0 1 5.84 0c2.22-1.49 3.2-1.18 3.2-1.18.64 1.61.24 2.8.12 3.1.76.81 1.19 1.84 1.19 3.1 0 4.49-2.71 5.47-5.3 5.76.42.36.79 1.08.79 2.18v3.32c0 .32.21.69.81.57A11.65 11.65 0 0 0 12 .6Z"/>`;
