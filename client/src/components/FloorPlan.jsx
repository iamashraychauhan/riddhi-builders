import { motion } from 'framer-motion';

// Rough floor plan drawn from the unit name ("2 BHK", "4 BHK Villa", "Office Suite", "Plot ...").
// Room sizes are in % of the plan so it scales to any width.
// It's only indicative - the architect's real plans should replace this later.
function rooms(type) {
  const t = type.toLowerCase();
  const bhk = parseInt(t, 10);
  if (t.includes('plot')) {
    return { kind: 'plot' };
  }
  if (t.includes('shop') || t.includes('retail')) {
    return { list: [['Shop floor', 0, 0, 100, 75], ['Store', 0, 75, 60, 25], ['WC', 60, 75, 40, 25]] };
  }
  if (t.includes('office') || t.includes('floor')) {
    return { list: [['Open workspace', 0, 0, 65, 65], ['Cabin', 65, 0, 35, 32], ['Meeting', 65, 32, 35, 33], ['Reception', 0, 65, 45, 35], ['Pantry', 45, 65, 30, 35], ['WC', 75, 65, 25, 35]] };
  }
  if (bhk >= 4) {
    return { list: [['Living', 0, 0, 45, 40], ['Dining', 45, 0, 25, 40], ['Kitchen', 70, 0, 30, 25], ['Utility', 70, 25, 30, 15], ['Master bed', 0, 40, 35, 35], ['Bed 2', 35, 40, 30, 35], ['Bed 3', 65, 40, 35, 35], ['Bed 4', 0, 75, 35, 25], ['Toilet', 35, 75, 15, 25], ['Toilet', 50, 75, 15, 25], ['Deck', 65, 75, 35, 25]] };
  }
  if (bhk === 3) {
    return { list: [['Living', 0, 0, 50, 42], ['Kitchen', 50, 0, 28, 28], ['Dining', 50, 28, 28, 14], ['Balcony', 78, 0, 22, 42], ['Master bed', 0, 42, 38, 34], ['Bed 2', 38, 42, 32, 34], ['Bed 3', 70, 42, 30, 34], ['Toilet', 0, 76, 20, 24], ['Toilet', 20, 76, 18, 24], ['Passage', 38, 76, 62, 24]] };
  }
  if (bhk === 2) {
    return { list: [['Living & dining', 0, 0, 55, 48], ['Kitchen', 55, 0, 25, 30], ['Balcony', 80, 0, 20, 48], ['Wash', 55, 30, 25, 18], ['Master bed', 0, 48, 42, 52], ['Bed 2', 42, 48, 36, 52], ['Toilet', 78, 48, 22, 26], ['Toilet', 78, 74, 22, 26]] };
  }
  return { list: [['Living', 0, 0, 55, 50], ['Kitchen', 55, 0, 45, 32], ['Balcony', 55, 32, 45, 18], ['Bedroom', 0, 50, 62, 50], ['Toilet', 62, 50, 38, 50]] };
}

export default function FloorPlan({ type, area }) {
  const plan = rooms(type);
  const W = 400;
  const H = 300;
  const pad = 20;
  const sx = (W - pad * 2) / 100;
  const sy = (H - pad * 2) / 100;

  if (plan.kind === 'plot') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="floorplan" role="img" aria-label={`${type} layout`}>
        <rect x="60" y="40" width="280" height="200" className="fp-room" />
        <line x1="60" y1="260" x2="340" y2="260" className="fp-dim" />
        <text x="200" y="278" className="fp-dimtext">Road frontage</text>
        <text x="200" y="135" className="fp-label">{type}</text>
        <text x="200" y="155" className="fp-sub">{area?.toLocaleString('en-IN')} sq.ft</text>
        <text x="40" y="145" className="fp-dimtext" transform="rotate(-90 40 145)">Depth</text>
      </svg>
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="floorplan" role="img" aria-label={`${type} floor plan`}>
      <rect x={pad} y={pad} width={W - pad * 2} height={H - pad * 2} className="fp-outline" />
      {plan.list.map(([name, x, y, w, h], i) => (
        <motion.g key={`${name}-${i}`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
          <rect x={pad + x * sx} y={pad + y * sy} width={w * sx} height={h * sy} className={`fp-room ${/balcony|deck/i.test(name) ? 'fp-room--out' : ''}`} />
          <text x={pad + (x + w / 2) * sx} y={pad + (y + h / 2) * sy + 4} className="fp-label">{name}</text>
          {/* door gap */}
          <line x1={pad + (x + w / 2 - 4) * sx} y1={pad + (y + h) * sy} x2={pad + (x + w / 2 + 4) * sx} y2={pad + (y + h) * sy} className="fp-door" />
        </motion.g>
      ))}
    </svg>
  );
}
