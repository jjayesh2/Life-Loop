import { useState } from 'react';

const plans = [
  { id: 'free', name: 'Community', price: '₹0', perks: ['Stock visibility', 'Emergency requests', 'QR traceability'] },
  { id: 'hospital', name: 'Hospital Pro', price: '₹2,999/mo', perks: ['Expiry alerts', 'Demand forecasts', 'Analytics'] },
  { id: 'network', name: 'City Network', price: '₹14,999/mo', perks: ['MILP optimizer', 'Disaster simulator', 'Audit exports'] },
];

const post = async (path: string, body: object) => {
  const r = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/billing/${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.detail);
  return data;
};

const loadCheckout = () => new Promise<void>((ok, fail) => {
  if ((window as any).Razorpay) return ok();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => ok();
  s.onerror = () => fail(new Error('Checkout failed to load'));
  document.body.appendChild(s);
});

export function PricingPage() {
  const [msg, setMsg] = useState('');
  const buy = async (plan: string) => {
    try {
      setMsg('Opening checkout…');
      const order = await post('order', { plan });
      await loadCheckout();
      new (window as any).Razorpay({
        key: order.key, order_id: order.id, amount: order.amount, name: 'LifeLoop',
        theme: { color: '#e11d48' },
        handler: (res: object) => post('verify', res)
          .then(() => setMsg('Payment verified ✓'))
          .catch((e) => setMsg(e.message)),
      }).open();
      setMsg('');
    } catch (e) { setMsg((e as Error).message); }
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Keep the loop alive</h1>
      <p className="text-slate-500">Subscriptions pay for software. Blood itself is never sold.</p>
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className="plan rounded-2xl bg-white border p-6 space-y-4">
            <h2 className="font-semibold">{p.name}</h2>
            <div className="text-3xl font-bold text-rose-600">{p.price}</div>
            <ul className="text-sm text-slate-600 space-y-1">{p.perks.map((x) => <li key={x}>🩸 {x}</li>)}</ul>
            {p.id !== 'free' && (
              <button onClick={() => buy(p.id)} className="w-full rounded-lg bg-rose-600 text-white py-2">Subscribe</button>
            )}
          </div>
        ))}
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}
