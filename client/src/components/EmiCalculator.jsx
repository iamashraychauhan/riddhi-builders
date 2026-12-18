import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { emi, formatINR, formatPrice } from '../utils.js';

export default function EmiCalculator({ defaultPrice = 5000000 }) {
  const [price, setPrice] = useState(defaultPrice);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const { monthly, principal, interest, total } = useMemo(() => {
    const p = price * (1 - down / 100);
    const m = emi(p, rate, years);
    const t = m * years * 12;
    return { monthly: m, principal: p, interest: t - p, total: t };
  }, [price, down, rate, years]);

  const share = total ? principal / total : 1;
  const C = 2 * Math.PI * 70;

  return (
    <div className="emi">
      <div className="emi-controls">
        <Slider label="Property price" value={price} min={1000000} max={30000000} step={100000} onChange={setPrice} display={formatPrice(price)} />
        <Slider label="Down payment" value={down} min={10} max={60} step={1} onChange={setDown} display={`${down}%`} />
        <Slider label="Interest rate (p.a.)" value={rate} min={6} max={13} step={0.05} onChange={setRate} display={`${rate.toFixed(2)}%`} />
        <Slider label="Loan tenure" value={years} min={5} max={30} step={1} onChange={setYears} display={`${years} yrs`} />
      </div>
      <div className="emi-result">
        <svg viewBox="0 0 180 180" className="emi-donut" aria-hidden="true">
          <circle cx="90" cy="90" r="70" className="emi-donut-bg" />
          <motion.circle
            cx="90" cy="90" r="70"
            className="emi-donut-fg"
            strokeDasharray={C}
            animate={{ strokeDashoffset: C * (1 - share) }}
            transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          />
        </svg>
        <div className="emi-centre">
          <small>Monthly EMI</small>
          <motion.strong key={Math.round(monthly)} initial={{ opacity: 0.3, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {formatINR(monthly)}
          </motion.strong>
        </div>
        <ul className="emi-legend">
          <li><i className="dot dot--brass" /> Principal <b>{formatPrice(principal)}</b></li>
          <li><i className="dot dot--ink" /> Interest <b>{formatPrice(interest)}</b></li>
          <li>Total payable <b>{formatPrice(total)}</b></li>
        </ul>
        <p className="emi-note">Indicative figures. Final EMI depends on your bank's sanction.</p>
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, display }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="slider">
      <span className="slider-top">
        <span>{label}</span>
        <b>{display}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--pct': `${pct}%` }}
      />
    </label>
  );
}
