import { memo, useId } from 'react';

// Colour sets for the drawing: [sky top, sky bottom, sun, building, building shade, ground]
const PALETTES = [
  ['#1d2a3a', '#d99a5b', '#ffd9a0', '#2a2622', '#1b1815', '#3b3328'], // dusk gold
  ['#7fb3a6', '#e9e2cf', '#fff6d8', '#4a5a52', '#36443e', '#5d7a55'], // morning green
  ['#0f2740', '#5f8fb8', '#cfe6ff', '#1d3550', '#132538', '#263a4a'], // glass blue
  ['#5b2a2f', '#e7a07a', '#ffe0b8', '#3d2326', '#2a1719', '#4b3a2c'], // terracotta
  ['#2e2a4a', '#b99ac2', '#ffe8f0', '#2f2b42', '#201d30', '#3e3a4c'], // lavender
  ['#3f4a36', '#d8cfa6', '#fff2c4', '#4c4a38', '#38372a', '#6b7a46'], // sage
];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Windows({ x, y, w, h, cols, rows, rand, lit = '#ffd79a', dark, twinkle }) {
  const gx = w / cols;
  const gy = h / rows;
  const out = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const on = rand() > 0.55;
      const tw = twinkle && on && rand() > 0.8;
      out.push(
        <rect
          key={`${r}-${c}`}
          x={x + c * gx + gx * 0.22}
          y={y + r * gy + gy * 0.22}
          width={gx * 0.56}
          height={gy * 0.56}
          rx="0.6"
          fill={on ? lit : dark}
          opacity={on ? 0.92 : 0.55}
          className={tw ? 'art-twinkle' : undefined}
          style={tw ? { animationDelay: `${(rand() * 4).toFixed(2)}s` } : undefined}
        />
      );
    }
  }
  return out;
}

function Tree({ x, y, s = 1, color }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.2" y="-6" width="2.4" height="8" fill="#2a2018" />
      <circle cx="0" cy="-12" r="8" fill={color} />
      <circle cx="-5" cy="-8" r="5.5" fill={color} opacity="0.85" />
      <circle cx="5" cy="-9" r="6" fill={color} opacity="0.9" />
    </g>
  );
}

function Residential({ p, rand, floors = 12, twinkle }) {
  const f = Math.max(5, Math.min(18, floors));
  const towerH = 40 + f * 11;
  const baseY = 250;
  const tx = 150;
  const tw = 100;
  return (
    <g>
      {/* side block */}
      <rect x="62" y={baseY - towerH * 0.55} width="80" height={towerH * 0.55} fill={p[4]} />
      <Windows x={62} y={baseY - towerH * 0.55 + 6} w={80} h={towerH * 0.55 - 12} cols={5} rows={Math.round(f * 0.55)} rand={rand} dark={p[3]} twinkle={twinkle} />
      {/* main tower */}
      <rect x={tx} y={baseY - towerH} width={tw} height={towerH} fill={p[3]} />
      <rect x={tx + tw - 18} y={baseY - towerH} width="18" height={towerH} fill={p[4]} opacity="0.7" />
      <rect x={tx - 4} y={baseY - towerH - 6} width={tw + 8} height="6" fill={p[4]} />
      <Windows x={tx + 4} y={baseY - towerH + 8} w={tw - 26} h={towerH - 16} cols={6} rows={f} rand={rand} dark={p[4]} twinkle={twinkle} />
      {Array.from({ length: f }, (_, i) => (
        <rect key={i} x={tx - 3} y={baseY - towerH + 8 + i * ((towerH - 16) / f) + (towerH - 16) / f - 2} width={tw - 20} height="1.6" fill="#000" opacity="0.25" />
      ))}
      {/* right block */}
      <rect x="258" y={baseY - towerH * 0.72} width="78" height={towerH * 0.72} fill={p[3]} />
      <Windows x={262} y={baseY - towerH * 0.72 + 6} w={70} h={towerH * 0.72 - 12} cols={4} rows={Math.round(f * 0.72)} rand={rand} dark={p[4]} twinkle={twinkle} />
      {[40, 70, 345, 372].map((x, i) => <Tree key={x} x={x} y={baseY} s={0.9 + (i % 2) * 0.25} color={p[5]} />)}
    </g>
  );
}

function Commercial({ p, rand, twinkle, uid }) {
  const baseY = 250;
  const mullions = Array.from({ length: 12 }, (_, i) => i);
  return (
    <g>
      <defs>
        <linearGradient id={`glass${uid}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={p[2]} stopOpacity="0.55" />
          <stop offset="0.45" stopColor={p[3]} stopOpacity="0.95" />
          <stop offset="1" stopColor={p[4]} />
        </linearGradient>
      </defs>
      <rect x="70" y="120" width="90" height="130" fill={p[4]} />
      <Windows x={74} y={126} w={82} h={118} cols={5} rows={8} rand={rand} dark={p[3]} twinkle={twinkle} />
      <polygon points="150,60 300,48 300,250 150,250" fill={`url(#glass${uid})`} />
      {mullions.map((i) => (
        <line key={i} x1={150 + i * 12.5} y1={60 - i} x2={150 + i * 12.5} y2="250" stroke="#fff" strokeOpacity="0.12" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <line key={`h${i}`} x1="150" y1={72 + i * 13} x2="300" y2={62 + i * 13.6} stroke="#fff" strokeOpacity="0.1" />
      ))}
      <rect x="150" y="226" width="150" height="24" fill={p[2]} opacity="0.35" />
      <rect x="300" y="140" width="62" height="110" fill={p[3]} />
      <Windows x={304} y={146} w={54} h={98} cols={3} rows={7} rand={rand} dark={p[4]} twinkle={twinkle} />
      {[48, 378].map((x) => <Tree key={x} x={x} y={baseY} color={p[5]} />)}
    </g>
  );
}

function Villas({ p, rand }) {
  const baseY = 250;
  const houses = [0, 1, 2];
  return (
    <g>
      <rect x="0" y="236" width="400" height="20" fill={p[5]} opacity="0.7" />
      {houses.map((i) => {
        const x = 40 + i * 115;
        const h = 70 + Math.round(rand() * 14);
        return (
          <g key={i}>
            <rect x={x} y={baseY - h} width="96" height={h} fill={i === 1 ? p[3] : p[4]} />
            <polygon points={`${x - 8},${baseY - h} ${x + 48},${baseY - h - 34} ${x + 104},${baseY - h}`} fill={p[4]} />
            <polygon points={`${x + 48},${baseY - h - 34} ${x + 104},${baseY - h} ${x + 84},${baseY - h}`} fill="#000" opacity="0.2" />
            <rect x={x + 12} y={baseY - h + 14} width="24" height="20" fill="#ffd79a" opacity={rand() > 0.3 ? 0.9 : 0.4} />
            <rect x={x + 58} y={baseY - h + 14} width="24" height="20" fill="#ffd79a" opacity={rand() > 0.3 ? 0.9 : 0.4} />
            <rect x={x + 38} y={baseY - 30} width="20" height="30" fill="#1a1410" />
            <rect x={x + 6} y={baseY - h / 2 + 4} width="84" height="2" fill="#000" opacity="0.2" />
          </g>
        );
      })}
      {[22, 150, 268, 388].map((x, i) => <Tree key={x} x={x} y={baseY} s={0.8 + (i % 2) * 0.3} color={p[5]} />)}
    </g>
  );
}

function Plots({ p, rand }) {
  const lines = [];
  for (let i = -6; i <= 6; i += 1) {
    lines.push(<line key={`v${i}`} x1={200 + i * 14} y1="170" x2={200 + i * 70} y2="300" stroke="#fff" strokeOpacity="0.35" />);
  }
  [182, 200, 225, 260].forEach((y) => lines.push(<line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} stroke="#fff" strokeOpacity="0.3" />));
  return (
    <g>
      <polygon points="0,170 400,170 400,300 0,300" fill={p[5]} />
      {lines}
      <polygon points="186,170 214,170 290,300 110,300" fill={p[4]} />
      <line x1="200" y1="172" x2="200" y2="300" stroke={p[2]} strokeDasharray="8 8" strokeOpacity="0.8" />
      {Array.from({ length: 12 }, (_, i) => (
        <Tree key={i} x={20 + i * 34 + rand() * 10} y={168 + rand() * 4} s={0.45 + rand() * 0.25} color={p[3]} />
      ))}
      <rect x="168" y="140" width="64" height="30" fill={p[3]} />
      <polygon points="160,140 200,118 240,140" fill={p[4]} />
      <rect x="192" y="150" width="16" height="20" fill="#ffd79a" opacity="0.85" />
    </g>
  );
}

// SVG building drawing, generated from a seed so it looks the same every time.
// Only shows up if a photo is missing or fails to load - better than a broken image icon.
function BuildingArt({ category = 'Residential', palette = 0, variant = 0, floors, title, className = '', twinkle = true }) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[((palette % PALETTES.length) + PALETTES.length) % PALETTES.length];
  const rand = rng(palette * 97 + variant * 13 + 7);
  const sunX = 70 + ((palette * 53 + variant * 71) % 260);

  return (
    <svg className={`building-art ${className}`} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={title ? `${title} illustration` : 'Building illustration'}>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p[0]} />
          <stop offset="1" stopColor={p[1]} />
        </linearGradient>
        <radialGradient id={`sun${uid}`}>
          <stop offset="0" stopColor={p[2]} stopOpacity="0.95" />
          <stop offset="1" stopColor={p[2]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#sky${uid})`} />
      <circle cx={sunX} cy={variant % 2 ? 70 : 95} r="70" fill={`url(#sun${uid})`} className="art-sun" />
      <circle cx={sunX} cy={variant % 2 ? 70 : 95} r="16" fill={p[2]} opacity="0.9" />
      {/* distant skyline */}
      <path d="M0 230 L0 190 L30 190 L30 170 L55 170 L55 200 L90 200 L90 160 L110 160 L110 205 L330 205 L330 175 L355 175 L355 195 L400 195 L400 230 Z" fill={p[4]} opacity="0.35" />
      <g className="art-cloud">
        <ellipse cx="80" cy="60" rx="38" ry="8" fill="#fff" opacity="0.18" />
        <ellipse cx="300" cy="40" rx="48" ry="9" fill="#fff" opacity="0.14" />
      </g>
      {category === 'Commercial' && <Commercial p={p} rand={rand} twinkle={twinkle} uid={uid} />}
      {category === 'Villas' && <Villas p={p} rand={rand} />}
      {category === 'Plots' && <Plots p={p} rand={rand} />}
      {(category === 'Residential' || !['Commercial', 'Villas', 'Plots'].includes(category)) && (
        <Residential p={p} rand={rand} floors={floors} twinkle={twinkle} />
      )}
      {category !== 'Plots' && <rect x="0" y="250" width="400" height="50" fill={p[5]} />}
      {category !== 'Plots' && <rect x="0" y="250" width="400" height="3" fill="#000" opacity="0.2" />}
    </svg>
  );
}

export default memo(BuildingArt);
