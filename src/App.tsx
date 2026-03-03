import { useState, useEffect } from 'react';
import { useAppData } from './hooks/useAppData';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import AICoach from './components/AICoach';
import Planner from './components/Planner';
import Calendar from './components/Calendar';
import Tests from './components/Tests';
import Learnings from './components/Learnings';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, LayoutDashboard, Bot, BookOpen, Calendar as CalendarIcon, LineChart, Moon, Sun, Download, Upload, Trash2, Menu, CheckSquare } from 'lucide-react';

export default function App() {
  const { user, data, loading, syncing, updateData, login, logout } = useAppData();
  const [view, setView] = useState('dashboard');
  const [subView, setSubView] = useState('Physics');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Theme effect
  useEffect(() => {
    const isDark = data.theme === 'dark' || (data.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  }, [data.theme]);

  const toggleTheme = () => {
    updateData({ ...data, theme: data.theme === 'dark' ? 'light' : 'dark' });
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "jee_architect_backup_" + new Date().toISOString().slice(0, 10) + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.progress && parsed.tests) {
          updateData({ ...data, ...parsed });
          alert("Data restored successfully!");
        } else {
          alert("Invalid backup file.");
        }
      } catch (err) {
        alert("Error parsing file.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resetData = () => {
    if (confirm("Reset Everything? This cannot be undone.")) {
      updateData({
        progress: {},
        tests: [],
        events: {},
        theme: 'system',
        targetDate: '2026-01-20',
        syllabus: data.syllabus,
        trackingCols: data.trackingCols,
        learnings: []
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900 dark:border-zinc-800 dark:border-t-zinc-100"></div>
          <p className="text-sm font-medium text-zinc-500">Loading Architect...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={login} />;
  }

  const NavItem = ({ id, label, icon: Icon, sub }: any) => (
    <button
      onClick={() => {
        setView(id);
        if (sub) setSubView(sub);
        setSidebarOpen(false);
      }}
      className={clsx(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
        view === id && (!sub || subView === sub)
          ? "bg-zinc-100 font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
          : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  const daysLeft = Math.ceil((new Date(data.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 selection:bg-zinc-200 selection:text-black dark:selection:bg-zinc-800 dark:selection:text-white">
      {/* Sidebar */}
      <aside className={clsx(
        "fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-zinc-200 bg-white transition-transform duration-300 dark:border-zinc-800 dark:bg-zinc-900 md:relative md:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-800">
          <span className="font-serif text-2xl font-bold italic">Architect.</span>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-zinc-500">
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 flex flex-col gap-1 p-3 overflow-y-auto">
          <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
          <NavItem id="ai" label="AI Coach" icon={Bot} />
          <NavItem id="learnings" label="Learnings" icon={CheckSquare} />

          <div className="mt-6 mb-2 px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Syllabus</div>
          {Object.keys(data.syllabus || {}).map(sub => (
            <NavItem key={sub} id="planner" sub={sub} label={sub} icon={BookOpen} />
          ))}

          <div className="mt-6 mb-2 px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Tools</div>
          <NavItem id="calendar" label="Schedule" icon={CalendarIcon} />
          <NavItem id="tests" label="Scores" icon={LineChart} />
        </nav>

        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex justify-between items-center text-zinc-500">
            <button onClick={toggleTheme} className="hover:text-zinc-900 dark:hover:text-zinc-100 p-1" title="Toggle Theme">
              {data.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button onClick={exportData} className="hover:text-zinc-900 dark:hover:text-zinc-100 p-1" title="Backup Data">
              <Download className="h-4 w-4" />
            </button>
            <label className="hover:text-zinc-900 dark:hover:text-zinc-100 p-1 cursor-pointer" title="Restore Data">
              <Upload className="h-4 w-4" />
              <input type="file" accept=".json" className="hidden" onChange={importData} />
            </label>
            <button onClick={logout} className="hover:text-red-500 p-1" title="Logout">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <button onClick={resetData} className="w-full flex items-center justify-center gap-2 text-[10px] font-bold text-red-400 hover:text-red-500 uppercase tracking-wide py-1">
            <Trash2 className="h-3 w-3" /> Reset All Data
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto relative scroll-smooth p-4 pb-20 md:p-8 md:pb-8">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between mb-6">
          <button onClick={() => setSidebarOpen(true)} className="text-zinc-500">
            <Menu className="h-6 w-6" />
          </button>
          <span className="font-serif text-xl font-bold italic">Architect.</span>
          <div className="w-6"></div>
        </div>

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between md:items-end mb-8 gap-4">
          <div>
            <h1 className="font-serif text-4xl text-zinc-900 dark:text-zinc-100">
              {view === 'dashboard' ? 'Overview' : 
               view === 'ai' ? 'AI Coach' : 
               view === 'learnings' ? 'Learnings' :
               view === 'planner' ? 'Syllabus' : 
               view === 'calendar' ? 'Schedule' : 'Test Scores'}
            </h1>
            <p className="text-zinc-500 text-sm font-medium mt-1">JEE Main Target • {user.username}</p>
          </div>
          <div className="flex gap-6 md:text-right self-start md:self-auto">
            <div className="cursor-pointer group" onClick={() => {
              const newDate = prompt("Enter Target Date (YYYY-MM-DD):", data.targetDate);
              if (newDate && new Date(newDate).toString() !== "Invalid Date") {
                updateData({ ...data, targetDate: newDate });
              }
            }}>
              <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition">Days Left</div>
              <div className="font-serif text-3xl text-zinc-900 dark:text-zinc-100">{daysLeft > 0 ? daysLeft : 0}</div>
            </div>
            <div className="hidden md:block">
              <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Sync Status</div>
              <div className="font-serif text-3xl text-zinc-900 dark:text-zinc-100 flex items-center justify-end gap-2">
                {syncing ? <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse"></div> : <div className="h-2 w-2 rounded-full bg-green-500"></div>}
              </div>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={view + subView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {view === 'dashboard' && <Dashboard data={data} updateData={updateData} />}
            {view === 'ai' && <AICoach data={data} />}
            {view === 'learnings' && <Learnings data={data} updateData={updateData} />}
            {view === 'planner' && <Planner data={data} updateData={updateData} initialSubject={subView} />}
            {view === 'calendar' && <Calendar data={data} updateData={updateData} />}
            {view === 'tests' && <Tests data={data} updateData={updateData} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
