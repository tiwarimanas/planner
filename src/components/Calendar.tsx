import { useState } from 'react';
import { AppData } from '../hooks/useAppData';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, X, Plus } from 'lucide-react';

interface CalendarProps {
  data: AppData;
  updateData: (d: AppData) => void;
}

export default function Calendar({ data, updateData }: CalendarProps) {
  const [currDate, setCurrDate] = useState(new Date());
  const [selDate, setSelDate] = useState(new Date().toISOString().split('T')[0]);
  const [newEvent, setNewEvent] = useState('');

  const daysInMonth = new Date(currDate.getFullYear(), currDate.getMonth() + 1, 0).getDate();
  const startDay = new Date(currDate.getFullYear(), currDate.getMonth(), 1).getDay();

  const changeMonth = (delta: number) => {
    setCurrDate(new Date(currDate.getFullYear(), currDate.getMonth() + delta, 1));
  };

  const addEvent = () => {
    if (!newEvent.trim()) return;
    const newData = { ...data };
    if (!newData.events[selDate]) newData.events[selDate] = [];
    newData.events[selDate].push({ title: newEvent });
    updateData(newData);
    setNewEvent('');
  };

  const deleteEvent = (index: number) => {
    const newData = { ...data };
    newData.events[selDate].splice(index, 1);
    updateData(newData);
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 fade-in">
      <div className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 h-fit shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-xl text-zinc-900 dark:text-zinc-100">
            {currDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-1">
            <button onClick={() => changeMonth(-1)} className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => changeMonth(1)} className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1 mb-2 text-center text-[10px] font-bold text-zinc-400 uppercase">
          <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startDay }).map((_, i) => <div key={`empty-${i}`}></div>)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = i + 1;
            const dateStr = `${currDate.getFullYear()}-${String(currDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const isToday = new Date().toDateString() === new Date(currDate.getFullYear(), currDate.getMonth(), d).toDateString();
            const isSelected = dateStr === selDate;
            const hasEvents = data.events[dateStr]?.length > 0;

            return (
              <div 
                key={d}
                onClick={() => setSelDate(dateStr)}
                className={clsx(
                  "aspect-square rounded-xl flex flex-col items-center justify-center cursor-pointer transition relative text-sm",
                  isSelected ? "ring-2 ring-zinc-900 dark:ring-zinc-100" : "hover:bg-zinc-100 dark:hover:bg-zinc-800",
                  isToday && "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-bold"
                )}
              >
                <span>{d}</span>
                {hasEvents && <div className={clsx("w-1 h-1 rounded-full absolute bottom-2", isToday ? "bg-white dark:bg-zinc-900" : "bg-blue-500")}></div>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="w-full md:w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col h-fit shadow-sm">
        <div className="mb-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <h3 className="font-serif text-xl text-zinc-900 dark:text-zinc-100">
            {new Date(selDate).toLocaleDateString('default', { weekday: 'short', month: 'short', day: 'numeric' })}
          </h3>
        </div>
        
        <div className="flex-1 space-y-2 min-h-[100px] mb-4">
          {data.events[selDate]?.map((ev, i) => (
            <div key={i} className="p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm flex justify-between items-center group">
              <span>{ev.title}</span>
              <button onClick={() => deleteEvent(i)} className="text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {!data.events[selDate]?.length && (
            <div className="text-center text-zinc-400 text-xs mt-8">No events planned</div>
          )}
        </div>

        <div className="flex gap-2">
          <input 
            type="text" 
            value={newEvent}
            onChange={(e) => setNewEvent(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addEvent()}
            placeholder="Add task..." 
            className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none text-sm focus:border-zinc-900 dark:focus:border-zinc-100"
          />
          <button onClick={addEvent} className="px-3 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-sm hover:opacity-90 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
