'use client';

import { useState } from 'react';
import { waterPlan, type Inventory } from '@/lib/water-prepping';
import s from './prep.module.css';

const example = { adults: '2', children: '2', dogs: '0', cats: '0', days: '14', cases: '3', gallons: '0', extra: '0' };
const display = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const fmt = (n: number) => n > 0 && n < 0.005 ? '<0.01' : display.format(n);

export default function Planner() {
  const [values, setValues] = useState(example);
  const [well, setWell] = useState(false);
  const [apt, setApt] = useState(false);
  const entries = Object.entries(values).map(([k, v]) => [k, v === '' ? NaN : Number(v)]);
  const input = Object.fromEntries(entries) as Inventory;
  const plan = waterPlan(input);
  const field = (key: keyof Inventory, label: string) => {
    const fractional = key === 'gallons' || key === 'extra';
    const min = key === 'days' ? 1 : 0;
    const max = key === 'days' ? 365 : 99999;
    const invalid = values[key] === '' || input[key] < min || input[key] > max
      || (!fractional && !Number.isInteger(input[key]));
    return <label>{label}
      <input type="number" inputMode={fractional ? 'decimal' : 'numeric'} min={min} max={max}
        step={fractional ? 'any' : 1} aria-invalid={invalid} value={values[key]}
        onChange={event => setValues({ ...values, [key]: event.target.value })} />
    </label>;
  };
  const hours = plan?.hours ?? 0;
  const duration = hours < 24 ? (hours === 0 && plan?.stored ? 'Under 1 hour' : hours + (hours === 1 ? ' hour' : ' hours'))
    : Math.floor(hours / 24) + (hours < 48 ? ' day' : ' days') + (hours % 24 ? ' ' + hours % 24 + ' hr' : '');

  return <section id="calculator" className={s.panel} aria-label="Emergency water calculator">
    <div className={s.inputs}>
      <div className={s.row}><h2>Your household</h2>
        <button type="button" onClick={() => { setValues(example); setWell(false); setApt(false); }}>Reset example</button>
      </div>
      <div className={s.fields}>
        {field('adults', 'Adults')}{field('children', 'Children')}
        {field('dogs', 'Dogs')}{field('cats', 'Cats')}
        {field('days', 'Days to cover')}{field('extra', 'Extra gal/day')}
      </div>
      <p>Allow extra for heat, illness, pregnancy, other animals or medical needs. Count any special water separately if it can’t be used for drinking.</p>
      <h3>Drinking water already stored</h3>
      <div className={s.fields}>
        {field('cases', 'Cases of 24')}{field('gallons', 'Other gallons')}
      </div>
      <p>One case means 24 bottles of 16.9 fl oz each. Enter other sizes in gallons. Count each supply once.</p>
      <div className={s.fields}>
        <label>Water source<select value={well ? 'well' : 'city'} onChange={e => setWell(e.target.value === 'well')}>
          <option value="city">Public water</option><option value="well">Private well</option>
        </select></label>
        <label>Home<select value={apt ? 'apt' : 'house'} onChange={e => setApt(e.target.value === 'apt')}>
          <option value="house">House</option><option value="apt">Apartment</option>
        </select></label>
      </div>
    </div>
    <div className={s.result}>
      <div role="status" aria-live="polite" aria-atomic="true">
        <div className={s.kicker}>Estimated supply</div>
        {plan ? <>
          <strong className={s.duration}>{duration}</strong>
          <div className={s.row}><span>{fmt(plan.stored)} of {fmt(plan.target)} gal</span><strong>{plan.percent}%</strong></div>
          <div className={s.track}><div style={{width: plan.percent + '%'}} /></div>
          <p>Based on {fmt(plan.daily)} gallons a day for {input.days} {input.days === 1 ? 'day' : 'days'}.</p>
          {plan.gap > 1e-9 ? <>
            <h3>Still needed ≈ {fmt(plan.gap)} gal</h3>
            <p>Buy {plan.jugs} one-gallon {plan.jugs === 1 ? 'jug' : 'jugs'} <b>or</b> {plan.packs} more {plan.packs === 1 ? 'case' : 'cases'}. You can also fill sanitized food-grade containers with clean drinking water.</p>
          </> : <h3>You’ve met this storage goal. Check dates and look for leaks.</h3>}
          {input.days < 3 && <p>CDC recommends starting with at least three days of water.</p>}
        </> : <p>Check the highlighted fields. Include at least one person and 1–365 days. Use whole numbers for people, pets and cases. Enter zero for anything you don’t have.</p>}
      </div>
      <div className={s.tips}>
        <h3>Your backup plan</h3>
        <p>{well ? 'A power failure can stop your well pump. Set aside a reserve before a storm. If your well floods, use bottled water or another verified drinking water supply until the well is inspected, treated and tested.' : 'Save the utility’s emergency number and sign up for local alerts. A running faucet doesn’t rule out a drinking water advisory.'}</p>
        <p>{apt ? 'Choose containers you can carry up the stairs. Ask management how a power outage affects water pressure on your floor.' : 'Keep water in a cool, shaded spot away from fuel and cleaners. Practice dispensing from the largest jug before you need it.'}</p>
      </div>
      <button type="button" className={s.print} onClick={() => window.print()}>Print my water plan</button>
    </div>
  </section>;
}
