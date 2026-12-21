import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api';
import { useAuth, Auth, Weather24 } from './App.jsx';
import { useContext } from 'react';

import './realtime.js';

const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const Head = ({ title, sub, children }) => { const [a, ...b] = title.split(' '); return <div className="head"><div><h1><span>{a}</span> {b.join(' ')}</h1><p>{sub}</p></div>{children}</div>; };
const Stat = ({ icon, v, l }) => <div className="stat"><i>{icon}</i><b>{v}</b><small>{l}</small></div>;
const Empty = ({ icon, t, s, to, cta }) => <div className="empty"><span>{icon}</span><b>{t}</b><p>{s}</p>{to && <Link className="btn" to={to}>{cta}</Link>}</div>;
const useLoad = (path, dep = '') => {
  const [d, setD] = useState(null);
  const load = () => api(path).then(setD).catch(() => setD([]));
  useEffect(() => {
    load();
    const onLiveUpdate = () => load();
    window.addEventListener('agri:data:changed', onLiveUpdate);
    return () => window.removeEventListener('agri:data:changed', onLiveUpdate);
  }, [path + dep]);
  return [d, load];
};

function AuthCard({ title, children }) {
  return (
    <div className="authwrap">
      <div className="authcard">
        <div className="brand auth-brand">
          <span className="logo">🌱</span>
          <div className="brand-text">
            <b>Krishi<em>Connect</em></b>
            <span className="brand-sub">100% ORGANIC</span>
          </div>
        </div>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Login() {
  const { login } = useContext(Auth); const [f, setF] = useState({ email: '', password: '' }), [e, setE] = useState('');
  const go = async (creds = f) => { try { login(await api('/auth/login', 'POST', creds)); } catch (x) { setE(x.message); } };
  const quick = email => go({ email, password: 'password123' });

  return <AuthCard title="Welcome back">
    <div className="quick-demo-container">
      <small className="quick-demo-title">⚡ QUICK DEMO LOGINS</small>
      <div className="quick-demo-grid">
        <button type="button" className="btn sm" onClick={() => quick('ramesh@farm.com')}>👨‍🌾 Farmer</button>
        <button type="button" className="btn sm blue" onClick={() => quick('rahul@tajdining.com')}>🍽️ Buyer</button>
        <button type="button" className="btn sm ghost" onClick={() => quick('admin@krishiconnect.com')}>🛡️ Admin</button>
      </div>
    </div>
    <input placeholder="Email" value={f.email} onChange={x => setF({ ...f, email: x.target.value })} />
    <input type="password" placeholder="Password" value={f.password} onChange={x => setF({ ...f, password: x.target.value })} />
    {e && <p className="err">{e}</p>}<button className="btn full" onClick={() => go()}>Log in</button><p className="alt">New here? <Link to="/register">Create an account</Link></p></AuthCard>;
}
export function Register() {
  const { login } = useContext(Auth); const [f, setF] = useState({ role: 'farmer' }), [e, setE] = useState('');
  const s = k => x => setF({ ...f, [k]: x.target.value });
  const go = async () => { try { login(await api('/auth/register', 'POST', f)); } catch (x) { setE(x.message); } };
  return <AuthCard title="Create your account"><div className="seg">{[['farmer', 'Organic Farmer'], ['buyer', 'Restaurant / Buyer']].map(([v, l]) => <button key={v} className={f.role === v ? 'on' : ''} onClick={() => setF({ ...f, role: v })}>{l}</button>)}</div>
    <input placeholder="Full name" onChange={s('name')} /><input placeholder="Email" onChange={s('email')} /><input placeholder="Phone number" onChange={s('phone')} />
    <input type="password" placeholder="Password" onChange={s('password')} />{e && <p className="err">{e}</p>}
    <button className="btn full" onClick={go}>Sign up</button><p className="alt">Have an account? <Link to="/">Log in</Link></p></AuthCard>;
}

export function FarmerDash() {
  const [ps, load] = useLoad('/products/mine'); if (!ps) return null;
  const sold = ps.filter(p => p.status === 'SOLD');
  const act = async (id, a) => { try { a === 'del' ? await api('/products/' + id, 'DELETE') : await api(`/products/${id}/accept`, 'POST'); load(); } catch (x) { alert(x.message); } };
  return <><Head title="Farmer Dashboard" sub="Manage your certified organic crops and track live buyer bids">
    <div style={{ display: 'flex', gap: '8px' }}>
      <Link className="btn ghost" to="/calculator">🧮 Profit Calculator</Link>
      <Link className="btn" to="/add">⊕ Add Organic Crop</Link>
    </div>
  </Head>
    <div className="stats"><Stat icon="📦" v={ps.length} l="TOTAL PRODUCTS" /><Stat icon="📈" v={ps.filter(p => p.status === 'OPEN' && p.highestBid).length} l="ACTIVE BIDS" />
      <Stat icon="✔" v={sold.length} l="SOLD PRODUCTS" /><Stat icon="🌿" v={inr(sold.reduce((a, p) => a + p.highestBid, 0))} l="TOTAL VALUE" /></div>
    <div className="sec"><h2>My Organic Crops</h2><small>{ps.length} listed</small></div>
    {!ps.length ? <div className="panel"><Empty icon="🌾" t="No organic products yet" s="Start by adding your first certified organic crop to KrishiConnect" to="/add" cta="⊕ Add Organic Crop" /></div>
      : <div className="grid">{ps.map(p => <div className="card" key={p._id}>
        <div className="card-media">
          {p.image && <img src={p.image} alt={p.name} />}
          <span className="organic-tag">🌱 100% Organic</span>
        </div>
        <div className="row"><h3>{p.name}</h3><span className={'pill ' + p.status}>{p.status}</span></div><p className="muted">{p.description}</p>
        <div className="kv"><div><small>QUANTITY</small><b>{p.quantity} {p.unit}</b></div><div><small>BASE PRICE</small><b>{inr(p.basePrice)}/unit</b></div></div>
        <div className="bidbox"><small>CURRENT HIGHEST BID</small><b>{p.highestBid ? inr(p.highestBid) : 'No bids yet'}</b></div>
        <small className="muted">Ends: {new Date(p.bidEndDate).toLocaleDateString()}</small>
        {p.status === 'OPEN' && <div className="row"><button className="btn sm" onClick={() => act(p._id, 'acc')}>Accept bid</button><button className="btn sm ghost" onClick={() => act(p._id, 'del')}>Delete</button></div>}</div>)}</div>}</>;
}

export function AddProduct() {
  const nav = useNavigate(); const [f, setF] = useState({ unit: 'KG' }), [e, setE] = useState('');
  const s = k => x => setF({ ...f, [k]: x.target.value });
  const img = x => { const file = x.target.files[0]; if (!file) return; if (file.size > 5e6) return setE('Image must be under 5MB');
    const r = new FileReader(); r.onload = () => setF({ ...f, image: r.result }); r.readAsDataURL(file); };
  const go = async () => {
    if (!f.name || !f.name.trim()) return setE('Please enter crop name.');
    if (!/organic/i.test(f.name)) {
      return setE('KrishiConnect exclusively permits organic items. Crop name must contain "Organic" (e.g., Organic Sharbati Wheat, Organic Vine Tomatoes).');
    }
    try { await api('/products', 'POST', f); nav('/'); } catch (x) { setE(x.message); }
  };
  return <><Head title="Add Organic Crop" sub="List your certified organic harvest for open buyer bidding on KrishiConnect" />
    <div className="form">
      <div className="note organic-banner">
        <span className="note-icon">🌱</span>
        <div>
          <b>100% Certified Organic Marketplace Standard</b>
          <p>KrishiConnect exclusively accepts organic crops. Crop name must explicitly contain <strong>"Organic"</strong>.</p>
        </div>
      </div>
      <label>ORGANIC CROP NAME *
        <input placeholder="e.g., Organic Sharbati Wheat, Organic Vine Tomatoes" value={f.name || ''} onChange={s('name')} />
      </label>
      {f.name && !/organic/i.test(f.name) && (
        <button type="button" className="organic-auto-btn" onClick={() => setF({ ...f, name: `Organic ${f.name.trim()}` })}>
          ✨ Click to add "Organic" prefix: "Organic {f.name.trim()}"
        </button>
      )}
      <div className="organic-quick-chips">
        <small>QUICK PRESETS:</small>
        <div className="chip-row">
          {['Organic Wheat', 'Organic Tomatoes', 'Organic Basmati Paddy', 'Organic Kashmiri Apples', 'Organic Mangoes'].map(c => (
            <button key={c} type="button" className="preset-chip" onClick={() => setF({ ...f, name: c })}>+ {c}</button>
          ))}
        </div>
      </div>
      <label>DESCRIPTION & ORGANIC CERTIFICATION<textarea placeholder="Farming methods, soil nutrients, chemical-free certification, variety details..." onChange={s('description')} /></label>
      <label>PRODUCT IMAGE<div className="drop">{f.image ? <img src={f.image} alt="" /> : <><span>⇧</span><small>Click to upload crop image<br />PNG, JPG up to 5MB</small></>}<input type="file" accept="image/*" onChange={img} /></div></label>
      <div className="two"><label>QUANTITY *<input type="number" placeholder="Enter quantity" onChange={s('quantity')} /></label>
        <label>UNIT *<select value={f.unit} onChange={s('unit')}><option value="KG">Kilogram (KG)</option><option value="QUINTAL">Quintal</option><option value="TON">Ton</option></select></label></div>
      <label>BASE PRICE (₹) *<input type="number" placeholder="Minimum price for bidding" onChange={s('basePrice')} /></label>
      <label>BID END DATE *<input type="date" onChange={s('bidEndDate')} /></label>
      {e && <p className="err">{e}</p>}<button className="btn full" onClick={go}>List Organic Crop</button></div></>;
}

export function Marketplace() {
  const [q, setQ] = useState(''), [st, setSt] = useState('ALL'), [amt, setAmt] = useState({}), [msg, setMsg] = useState('');
  const [ps, load] = useLoad(`/products?search=${q}&status=${st}`); const [mb] = useLoad('/bids/mine'); const [os] = useLoad('/orders');
  const bid = async p => { try { await api(`/products/${p._id}/bids`, 'POST', { amount: amt[p._id] }); setMsg(''); load(); } catch (x) { setMsg(x.message); } };
  return <><Head title="Organic Marketplace" sub="Browse 100% certified organic produce directly from verified farmers" />
    <div className="stats"><Stat icon="🌱" v={(ps || []).filter(p => p.status === 'OPEN').length} l="AVAILABLE ORGANIC CROPS" /><Stat icon="🔨" v={mb?.lots || 0} l="MY ACTIVE BIDS" />
      <Stat icon="🏅" v={mb?.won || 0} l="WON BIDS" /><Stat icon="📈" v={inr((os || []).reduce((a, o) => a + o.amount, 0))} l="TOTAL SPENT" /></div>
    <div className="sec"><h2>Available Certified Organic Produce</h2></div>
    <div className="bar"><input placeholder="🔍 Search organic crops (e.g. Organic Wheat, Organic Apples)..." value={q} onChange={x => setQ(x.target.value)} />
      <select value={st} onChange={x => setSt(x.target.value)}><option value="ALL">All Status</option><option value="OPEN">Open for Bids</option><option value="SOLD">Sold</option><option value="CLOSED">Closed</option></select></div>
    {msg && <p className="err">{msg}</p>}
    <div className="grid">{(ps || []).map(p => <div className="card" key={p._id}>
      <div className="card-media">
        {p.image && <img src={p.image} alt={p.name} />}
        <span className="organic-tag">🌱 100% Organic</span>
      </div>
      <div className="row"><h3>{p.name}</h3><span className={'pill ' + p.status}>{p.status}</span></div><p className="muted">{p.description}</p>
      <div className="kv"><div><small>QUANTITY</small><b>{p.quantity} {p.unit}</b></div><div><small>BASE PRICE</small><b>{inr(p.basePrice)}/unit</b></div></div>
      <div className="bidbox"><small>CURRENT HIGHEST BID</small><b>{inr(p.highestBid || p.basePrice)}</b></div>
      <small className="muted">Ends: {new Date(p.bidEndDate).toLocaleDateString()} · Farmer: {p.farmer?.name}</small>
      {p.status === 'OPEN' && <div className="row"><input className="amt" type="number" placeholder="Your bid ₹" onChange={x => setAmt({ ...amt, [p._id]: x.target.value })} /><button className="btn sm blue" onClick={() => bid(p)}>Place Bid</button></div>}</div>)}</div></>;
}

export function MyBids() {
  const [d] = useLoad('/bids/mine'); if (!d) return null;
  return <><Head title="My Bids" sub="Track all your bidding activity" />
    <div className="stats three"><Stat icon="🔨" v={d.bids.length} l="TOTAL BIDS" /><Stat icon="🌿" v={d.lots} l="UNIQUE LOTS" /><Stat icon="🏅" v={d.won} l="HIGHEST BIDS WON" /></div>
    <div className="sec"><h2>Bidding History</h2></div>
    {!d.bids.length ? <div className="panel"><Empty icon="🔨" t="No bids placed yet" s="Browse the marketplace and place your first bid!" to="/" cta="Browse Products" /></div>
      : <table><thead><tr><th>Crop</th><th>Your bid</th><th>Highest</th><th>Status</th><th>Date</th></tr></thead><tbody>{d.bids.map(b => <tr key={b._id}><td>{b.product?.name}</td><td>{inr(b.amount)}</td><td>{inr(b.product?.highestBid)}</td><td><span className={'pill ' + b.product?.status}>{b.amount === b.product?.highestBid ? 'LEADING' : b.product?.status}</span></td><td>{new Date(b.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>}</>;
}

export function Orders() {
  const { user } = useAuth(); const [os, load] = useLoad('/orders'); if (!os) return null;
  const set = async (id, status) => { await api('/orders/' + id, 'PUT', { status }); load(); };
  return <><Head title="Orders" sub={user.role === 'farmer' ? 'Orders received from winning bids' : 'Orders from the bids you won'} />
    {!os.length ? <div className="panel"><Empty icon="📦" t="No orders yet" s="Orders appear here once a bid is accepted." /></div>
      : <table><thead><tr><th>Crop</th><th>Qty</th><th>Amount</th><th>{user.role === 'farmer' ? 'Buyer' : 'Farmer'}</th><th>Status</th></tr></thead><tbody>{os.map(o => <tr key={o._id}>
        <td>{o.product?.name}</td><td>{o.product?.quantity} {o.product?.unit}</td><td>{inr(o.amount)}</td><td>{(user.role === 'farmer' ? o.buyer : o.farmer)?.name}</td>
        <td>{user.role === 'farmer' ? <select value={o.status} onChange={x => set(o._id, x.target.value)}>{['CONFIRMED', 'SHIPPED', 'DELIVERED'].map(s => <option key={s}>{s}</option>)}</select> : <span className="pill OPEN">{o.status}</span>}</td></tr>)}</tbody></table>}</>;
}

export function Profile() {
  const { user, setUser } = useAuth(); const [ed, setEd] = useState(false), [f, setF] = useState(user);
  const save = async () => { const u = await api('/auth/me', 'PUT', { name: f.name, phone: f.phone }); setUser({ ...user, ...u }); setEd(false); };
  return <><Head title="My Profile" sub="Manage your account information" /><div className="profile"><div className="panel center"><span className="av big">{user.name[0]}</span>
    <h2>{user.name}</h2><span className="pill OPEN">{user.role === 'buyer' ? 'RESTAURANT' : user.role.toUpperCase()}</span>
    {ed ? <><input value={f.name} onChange={x => setF({ ...f, name: x.target.value })} /><input value={f.phone || ''} onChange={x => setF({ ...f, phone: x.target.value })} /></>
      : <div className="info">{[['FULL NAME', user.name], ['EMAIL ADDRESS', user.email], ['PHONE NUMBER', user.phone]].map(([l, v]) => <div key={l}><small>{l}</small><b>{v || '—'}</b></div>)}</div>}</div>
    <div className="panel row"><div><b>Edit Profile</b><small className="muted"> Update your personal information</small></div>
      <button className="btn sm" onClick={() => ed ? save() : setEd(true)}>{ed ? 'Save changes' : '✎ Edit'}</button></div></div></>;
}

export const Weather = () => <><Head title="Weather Today" sub="Conditions for planning harvest and delivery" /><Weather24 big /></>;

export function Admin() {
  const [st] = useLoad('/admin/stats'); const [us, load] = useLoad('/admin/users'); if (!us) return null;
  return <><Head title="Admin Panel" sub="Manage users and monitor the platform" />
    <div className="stats"><Stat icon="👥" v={st?.users} l="USERS" /><Stat icon="📦" v={st?.products} l="PRODUCTS" /><Stat icon="🔨" v={st?.bids} l="BIDS" /><Stat icon="🧾" v={st?.orders} l="ORDERS" /></div>
    <div className="sec"><h2>Users</h2></div><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th /></tr></thead><tbody>{us.map(u => <tr key={u._id}>
      <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.active ? 'Active' : 'Disabled'}</td>
      <td><button className="btn sm ghost" onClick={async () => { await api(`/admin/users/${u._id}/toggle`, 'PUT'); load(); }}>{u.active ? 'Disable' : 'Enable'}</button></td></tr>)}</tbody></table></>;
}

export function ProfitCalculator() {
  const initial = { cropName: '', quantity: '', sellingPrice: '', transportCost: '', packagingCost: '', otherExpenses: '' };
  const [f, setF] = useState(initial);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');

  const s = k => e => setF({ ...f, [k]: e.target.value });

  const calc = () => {
    setErr('');
    if (f.quantity === '' || isNaN(f.quantity)) return setErr('Please enter a valid quantity in kilograms.');
    const q = Number(f.quantity);
    if (q <= 0) return setErr('Quantity must be greater than zero (kg).');

    if (f.sellingPrice === '' || isNaN(f.sellingPrice)) return setErr('Please enter a valid selling price per kg.');
    const sp = Number(f.sellingPrice);
    if (sp < 0) return setErr('Selling price cannot be negative.');

    const tc = f.transportCost === '' ? 0 : Number(f.transportCost);
    if (isNaN(tc) || tc < 0) return setErr('Transportation cost cannot be negative.');

    const pc = f.packagingCost === '' ? 0 : Number(f.packagingCost);
    if (isNaN(pc) || pc < 0) return setErr('Packaging cost cannot be negative.');

    const oe = f.otherExpenses === '' ? 0 : Number(f.otherExpenses);
    if (isNaN(oe) || oe < 0) return setErr('Other expenses cannot be negative.');

    const totalRevenue = q * sp;
    const totalExpenses = tc + pc + oe;
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    setRes({
      cropName: f.cropName.trim(),
      totalRevenue,
      totalExpenses,
      netProfit,
      profitMargin
    });
  };

  const reset = () => {
    setF(initial);
    setRes(null);
    setErr('');
  };

  const formatMoney = n => {
    const num = Number(n || 0);
    const isNeg = num < 0;
    const abs = Math.abs(num);
    const str = abs.toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(abs) ? 0 : 2,
      maximumFractionDigits: 2
    });
    return (isNeg ? '-' : '') + '₹' + str;
  };

  return <>
    <Head title="Organic Profit Calculator" sub="Estimate crop revenue, certified packaging, and transport costs before listing your harvest" />

    {res && <div style={{ marginBottom: '24px' }}>
      <div className="sec">
        <h2>Calculation Results {res.cropName ? `· ${res.cropName}` : ''}</h2>
        <small>{res.netProfit >= 0 ? 'Estimated Net Profit' : 'Estimated Net Loss'}</small>
      </div>
      <div className="stats">
        <Stat icon="💰" v={formatMoney(res.totalRevenue)} l="TOTAL REVENUE" />
        <Stat icon="🚚" v={formatMoney(res.totalExpenses)} l="TOTAL EXPENSES" />
        <Stat
          icon={res.netProfit >= 0 ? '📈' : '📉'}
          v={formatMoney(res.netProfit)}
          l={res.netProfit >= 0 ? 'NET PROFIT' : 'NET LOSS'}
        />
        <Stat
          icon="📊"
          v={`${Number(res.profitMargin.toFixed(2))}%`}
          l="PROFIT MARGIN"
        />
      </div>
    </div>}

    <div className="form">
      <div className="note organic-banner">
        <span className="note-icon">🌱</span>
        <div>
          <b>Organic Harvest Profitability Planner</b>
          <p>Plan pricing for your chemical-free yield to maximize earnings while staying competitive in open buyer bidding.</p>
        </div>
      </div>

      <label>
        ORGANIC CROP NAME
        <input
          placeholder="e.g., Organic Sharbati Wheat, Organic Vine Tomatoes, Organic Basmati"
          value={f.cropName}
          onChange={s('cropName')}
        />
      </label>

      <div className="two">
        <label>
          QUANTITY IN KILOGRAMS (KG) *
          <input
            type="number"
            min="0.01"
            step="any"
            placeholder="e.g., 100"
            value={f.quantity}
            onChange={s('quantity')}
          />
        </label>
        <label>
          SELLING PRICE PER KG (₹) *
          <input
            type="number"
            min="0"
            step="any"
            placeholder="e.g., 20"
            value={f.sellingPrice}
            onChange={s('sellingPrice')}
          />
        </label>
      </div>

      <div className="two">
        <label>
          TRANSPORTATION COST IN ₹
          <input
            type="number"
            min="0"
            step="any"
            placeholder="e.g., 500"
            value={f.transportCost}
            onChange={s('transportCost')}
          />
        </label>
        <label>
          PACKAGING COST IN ₹
          <input
            type="number"
            min="0"
            step="any"
            placeholder="e.g., 200"
            value={f.packagingCost}
            onChange={s('packagingCost')}
          />
        </label>
      </div>

      <label>
        OTHER EXPENSES IN ₹
        <input
          type="number"
          min="0"
          step="any"
          placeholder="Mandi fee, storage, labor (e.g., 100)"
          value={f.otherExpenses}
          onChange={s('otherExpenses')}
        />
      </label>

      {err && <p className="err">{err}</p>}

      <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
        <button type="button" className="btn full" style={{ margin: 0, flex: 2 }} onClick={calc}>
          Calculate Profit
        </button>
        <button type="button" className="btn ghost" style={{ flex: 1 }} onClick={reset}>
          Clear / Reset
        </button>
      </div>
    </div>
  </>;
}

