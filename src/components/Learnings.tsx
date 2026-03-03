import { useState } from 'react';
import { AppData, Learning } from '../hooks/useAppData';
import { Plus, Trash2, Check } from 'lucide-react';
import clsx from 'clsx';

interface LearningsProps {
  data: AppData;
  updateData: (d: AppData) => void;
}

export default function Learnings({ data, updateData }: LearningsProps) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    subject: Object.keys(data.syllabus || {})[0] || 'Physics',
    chapter: '',
    task: ''
  });

  const learnings = data.learnings || [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.task.trim() || !form.chapter) return;

    const newLearning: Learning = {
      id: Date.now().toString(),
      date: form.date,
      subject: form.subject,
      chapter: form.chapter,
      task: form.task,
      completed: false
    };

    updateData({
      ...data,
      learnings: [newLearning, ...learnings]
    });

    setForm({ ...form, task: '' });
  };

  const toggleComplete = (id: string) => {
    updateData({
      ...data,
      learnings: learnings.map(l => l.id === id ? { ...l, completed: !l.completed } : l)
    });
  };

  const deleteLearning = (id: string) => {
    updateData({
      ...data,
      learnings: learnings.filter(l => l.id !== id)
    });
  };

  const availableChapters = (data.syllabus?.[form.subject] || []).flatMap(b => b.chapters);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 fade-in h-full">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:col-span-1 h-fit shadow-sm">
        <h3 className="font-serif text-xl mb-4 text-zinc-900 dark:text-zinc-100">Log Learning</h3>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Date</label>
            <input 
              type="date" 
              value={form.date} 
              onChange={e => setForm({ ...form, date: e.target.value })} 
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100" 
              required 
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Subject</label>
            <select 
              value={form.subject} 
              onChange={e => setForm({ ...form, subject: e.target.value, chapter: '' })} 
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100"
            >
              {Object.keys(data.syllabus || {}).map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Chapter</label>
            <select 
              value={form.chapter} 
              onChange={e => setForm({ ...form, chapter: e.target.value })} 
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100"
              required
            >
              <option value="" disabled>Select Chapter</option>
              {availableChapters.map(chap => (
                <option key={chap} value={chap}>{chap}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-zinc-500 mb-1">Task / Topic</label>
            <input 
              type="text" 
              value={form.task} 
              onChange={e => setForm({ ...form, task: e.target.value })} 
              placeholder="e.g. Solved 50 PYQs" 
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100" 
              required 
            />
          </div>

          <button type="submit" className="w-full py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg font-medium text-sm hover:opacity-90 transition flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Add Learning
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:col-span-2 overflow-hidden flex flex-col h-[500px] shadow-sm">
        <h3 className="font-serif text-xl mb-4 text-zinc-900 dark:text-zinc-100">Learning History</h3>
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {learnings.length === 0 ? (
            <div className="text-center text-zinc-500 text-sm mt-10">No learnings logged yet.</div>
          ) : (
            learnings.map(l => (
              <div key={l.id} className={clsx(
                "p-4 rounded-xl border transition-all flex items-start gap-3 group",
                l.completed 
                  ? "bg-zinc-50 border-zinc-200 dark:bg-zinc-800/50 dark:border-zinc-800 opacity-60" 
                  : "bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700 shadow-sm"
              )}>
                <button 
                  onClick={() => toggleComplete(l.id)}
                  className={clsx(
                    "mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors",
                    l.completed 
                      ? "bg-zinc-900 border-zinc-900 dark:bg-zinc-100 dark:border-zinc-100" 
                      : "border-zinc-300 dark:border-zinc-600 hover:border-zinc-400"
                  )}
                >
                  {l.completed && <Check className="w-3 h-3 text-white dark:text-zinc-900" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{l.date}</span>
                    <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700"></span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{l.subject}</span>
                  </div>
                  <p className={clsx("text-sm font-medium text-zinc-900 dark:text-zinc-100", l.completed && "line-through")}>
                    {l.task}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 truncate">{l.chapter}</p>
                </div>
                <button 
                  onClick={() => deleteLearning(l.id)}
                  className="text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
