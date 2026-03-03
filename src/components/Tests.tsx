import { useState } from 'react';
import { AppData } from '../hooks/useAppData';

interface TestsProps {
  data: AppData;
  updateData: (d: AppData) => void;
}

export default function Tests({ data, updateData }: TestsProps) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    name: '',
    mode: 'subject', // 'subject' | 'total'
    p: '',
    c: '',
    m: '',
    total: ''
  });

  const handleChange = (e: any) => {
    const { id, value } = e.target;
    setForm(prev => {
      const next = { ...prev, [id]: value };
      if (next.mode === 'subject' && (id === 'p' || id === 'c' || id === 'm')) {
        const p = parseInt(next.p) || 0;
        const c = parseInt(next.c) || 0;
        const m = parseInt(next.m) || 0;
        next.total = (p + c + m).toString();
      }
      return next;
    });
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const newData = { ...data };
    newData.tests.push({
      id: Date.now(),
      name: form.name,
      date: form.date,
      p: form.mode === 'subject' ? parseInt(form.p) || 0 : '-',
      c: form.mode === 'subject' ? parseInt(form.c) || 0 : '-',
      m: form.mode === 'subject' ? parseInt(form.m) || 0 : '-',
      total: parseInt(form.total) || 0
    });
    updateData(newData);
    setForm({ ...form, name: '', p: '', c: '', m: '', total: '' });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:col-span-1 h-fit shadow-sm">
        <h3 className="font-serif text-xl mb-4 text-zinc-900 dark:text-zinc-100">Log Score</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Date</label>
            <input 
              type="date" 
              id="date" 
              value={form.date} 
              onChange={handleChange} 
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100" 
              required 
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Test Name</label>
            <input 
              type="text" 
              id="name" 
              value={form.name} 
              onChange={handleChange} 
              placeholder="Mock 1" 
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100" 
              required 
            />
          </div>

          <div className="flex gap-4 p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs font-medium">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="scoreMode" 
                checked={form.mode === 'subject'} 
                onChange={() => setForm({ ...form, mode: 'subject' })} 
              /> Subject-wise
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="scoreMode" 
                checked={form.mode === 'total'} 
                onChange={() => setForm({ ...form, mode: 'total', p: '', c: '', m: '' })} 
              /> Total Only
            </label>
          </div>

          {form.mode === 'subject' && (
            <div className="grid grid-cols-3 gap-2">
              {['p', 'c', 'm'].map(sub => (
                <div key={sub}>
                  <label className="block text-xs font-bold text-center text-zinc-500 mb-1 uppercase">{sub}</label>
                  <input 
                    type="number" 
                    id={sub} 
                    // @ts-ignore
                    value={form[sub]} 
                    onChange={handleChange} 
                    className="w-full px-2 py-2 text-center bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100" 
                    placeholder="0" 
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Total Score</label>
            <input 
              type="number" 
              id="total" 
              value={form.total} 
              onChange={handleChange} 
              readOnly={form.mode === 'subject'}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-lg font-bold focus:border-zinc-900 dark:focus:border-zinc-100" 
              placeholder="0" 
            />
          </div>

          <button type="submit" className="w-full py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg font-medium text-sm hover:opacity-90 transition">
            Save Record
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:col-span-2 overflow-hidden flex flex-col h-[500px] shadow-sm">
        <h3 className="font-serif text-xl mb-4 text-zinc-900 dark:text-zinc-100">History</h3>
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 bg-white dark:bg-zinc-900">
              <tr>
                <th className="text-left pb-2 font-bold uppercase">Date</th>
                <th className="text-left pb-2 font-bold uppercase">Name</th>
                <th className="pb-2 text-center font-bold uppercase">P</th>
                <th className="pb-2 text-center font-bold uppercase">C</th>
                <th className="pb-2 text-center font-bold uppercase">M</th>
                <th className="text-right pb-2 font-bold uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {[...data.tests].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => (
                <tr key={t.id}>
                  <td className="py-3 text-zinc-500 text-xs">{t.date}</td>
                  <td className="py-3 font-medium text-zinc-900 dark:text-zinc-200">{t.name}</td>
                  <td className="py-3 text-center text-zinc-500">{t.p}</td>
                  <td className="py-3 text-center text-zinc-500">{t.c}</td>
                  <td className="py-3 text-center text-zinc-500">{t.m}</td>
                  <td className="py-3 text-right font-bold text-zinc-900 dark:text-zinc-100">{t.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
