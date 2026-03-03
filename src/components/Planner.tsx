import React, { useState } from 'react';
import { AppData } from '../hooks/useAppData';
import clsx from 'clsx';
import { Check, Edit2, Plus, Trash2, X } from 'lucide-react';

interface PlannerProps {
  data: AppData;
  updateData: (d: AppData) => void;
  initialSubject?: string;
}

export default function Planner({ data, updateData, initialSubject = 'Physics' }: PlannerProps) {
  const [activeSubject, setActiveSubject] = useState(initialSubject);
  const [isEditing, setIsEditing] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newChapName, setNewChapName] = useState('');
  const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);

  const [newBlockName, setNewBlockName] = useState('');

  const syllabus = data.syllabus || {};
  const trackingCols = data.trackingCols || {};

  const toggleCheck = (sub: string, chap: string, col: string) => {
    if (isEditing) return;
    const newData = { ...data };
    if (!newData.progress[sub]) newData.progress[sub] = {};
    if (!newData.progress[sub][chap]) newData.progress[sub][chap] = {};
    
    newData.progress[sub][chap][col] = !newData.progress[sub][chap][col];
    updateData(newData);
  };

  const calculateStats = (sub: string) => {
    let t = 0, d = 0;
    const blocks = syllabus[sub] || [];
    const cols = trackingCols[sub] || [];
    
    blocks.forEach((b: any) => b.chapters.forEach((c: string) => {
      cols.forEach((k: string) => {
        t++;
        if (data.progress[sub]?.[c]?.[k]) d++;
      });
    }));
    return t ? Math.round((d / t) * 100) : 0;
  };

  const addColumn = () => {
    if (!newColName.trim()) return;
    const newData = JSON.parse(JSON.stringify(data));
    if (!newData.trackingCols[activeSubject]) newData.trackingCols[activeSubject] = [];
    if (!newData.trackingCols[activeSubject].includes(newColName.trim())) {
      newData.trackingCols[activeSubject].push(newColName.trim());
      updateData(newData);
    }
    setNewColName('');
  };

  const removeColumn = (colToRemove: string) => {
    const newData = JSON.parse(JSON.stringify(data));
    newData.trackingCols[activeSubject] = newData.trackingCols[activeSubject].filter((c: string) => c !== colToRemove);
    updateData(newData);
  };

  const addChapter = (blockIndex: number) => {
    if (!newChapName.trim()) return;
    const newData = JSON.parse(JSON.stringify(data));
    newData.syllabus[activeSubject][blockIndex].chapters.push(newChapName.trim());
    updateData(newData);
    setNewChapName('');
    setActiveBlockIndex(null);
  };

  const removeChapter = (blockIndex: number, chapIndex: number) => {
    const newData = JSON.parse(JSON.stringify(data));
    newData.syllabus[activeSubject][blockIndex].chapters.splice(chapIndex, 1);
    updateData(newData);
  };

  const addBlock = () => {
    if (!newBlockName.trim()) return;
    const newData = JSON.parse(JSON.stringify(data));
    if (!newData.syllabus[activeSubject]) newData.syllabus[activeSubject] = [];
    newData.syllabus[activeSubject].push({ name: newBlockName.trim(), chapters: [] });
    updateData(newData);
    setNewBlockName('');
  };

  return (
    <div className="space-y-4 fade-in h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="flex p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full md:w-fit shadow-sm overflow-x-auto">
          {Object.keys(syllabus).map(sub => (
            <button
              key={sub}
              onClick={() => setActiveSubject(sub)}
              className={clsx(
                "flex-1 md:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition whitespace-nowrap",
                activeSubject === sub 
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
              )}
            >
              {sub}
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={clsx(
            "px-4 py-2 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2",
            isEditing 
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" 
              : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          )}
        >
          {isEditing ? <Check className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
          {isEditing ? 'Done Editing' : 'Edit Syllabus'}
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden flex-1 flex flex-col shadow-sm">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-800/20">
          <h2 className="font-serif text-xl text-zinc-900 dark:text-zinc-100">{activeSubject}</h2>
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{calculateStats(activeSubject)}% Done</span>
        </div>
        <div className="overflow-auto flex-1">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-zinc-500 text-xs uppercase font-bold border-b border-zinc-200 dark:border-zinc-800 sticky top-0 bg-white dark:bg-zinc-900 z-10">
              <tr>
                <th className="p-3 pl-4 bg-white dark:bg-zinc-900 min-w-[200px]">Chapter</th>
                {(trackingCols[activeSubject] || []).map((col: string) => (
                <th key={col} className="p-3 text-center whitespace-nowrap bg-white dark:bg-zinc-900 group relative">
                  <div className="flex items-center justify-center gap-2">
                    {col}
                    {isEditing && (
                      <button onClick={() => removeColumn(col)} className="text-red-500 md:opacity-0 group-hover:opacity-100 transition bg-white dark:bg-zinc-900 rounded-full p-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </th>
                ))}
                {isEditing && (
                  <th className="p-2 bg-white dark:bg-zinc-900 min-w-[150px]">
                    <div className="flex gap-1">
                      <input 
                        type="text" 
                        value={newColName} 
                        onChange={e => setNewColName(e.target.value)}
                        placeholder="New Col" 
                        className="w-full px-2 py-1 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded outline-none"
                        onKeyDown={e => e.key === 'Enter' && addColumn()}
                      />
                      <button onClick={addColumn} className="p-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded hover:opacity-90">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {(syllabus[activeSubject] || []).map((block: any, bIdx: number) => (
                <React.Fragment key={block.name + bIdx}>
                  <tr>
                    <td colSpan={20} className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 text-[10px] font-bold uppercase tracking-widest p-2 pl-4 border-b border-zinc-200 dark:border-zinc-800 sticky left-0">
                      <div className="flex items-center justify-between">
                        <span>{block.name}</span>
                        {isEditing && (
                          <button onClick={() => setActiveBlockIndex(activeBlockIndex === bIdx ? null : bIdx)} className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1">
                            <Plus className="w-3 h-3" /> Add Chapter
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {block.chapters.map((chap: string, cIdx: number) => (
                    <tr key={chap + cIdx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition group">
                      <td className="p-3 pl-4 font-medium text-zinc-900 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-800 text-xs md:text-sm whitespace-normal sticky left-0 bg-white dark:bg-zinc-900 min-w-[200px]">
                        <div className="flex items-center justify-between">
                          <span>{chap}</span>
                          {isEditing && (
                            <button onClick={() => removeChapter(bIdx, cIdx)} className="text-zinc-400 hover:text-red-500 md:opacity-0 group-hover:opacity-100 transition p-1">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                      {(trackingCols[activeSubject] || []).map((col: string) => {
                        const isChecked = data.progress[activeSubject]?.[chap]?.[col] || false;
                        return (
                          <td key={col} className="p-3 border-b border-zinc-200 dark:border-zinc-800 text-center align-middle">
                            <div className="flex justify-center">
                              <div 
                                onClick={() => toggleCheck(activeSubject, chap, col)}
                                className={clsx(
                                  "w-5 h-5 border-2 rounded flex items-center justify-center transition-all",
                                  isEditing ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
                                  isChecked 
                                    ? "bg-zinc-900 border-zinc-900 dark:bg-zinc-100 dark:border-zinc-100" 
                                    : "border-zinc-300 dark:border-zinc-600 hover:border-zinc-400"
                                )}
                              >
                                {isChecked && <Check className="w-3 h-3 text-white dark:text-zinc-900" />}
                              </div>
                            </div>
                          </td>
                        );
                      })}
                      {isEditing && <td className="border-b border-zinc-200 dark:border-zinc-800"></td>}
                    </tr>
                  ))}
                  {isEditing && activeBlockIndex === bIdx && (
                    <tr>
                      <td className="p-2 pl-4 border-b border-zinc-200 dark:border-zinc-800 sticky left-0 bg-white dark:bg-zinc-900">
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={newChapName} 
                            onChange={e => setNewChapName(e.target.value)}
                            placeholder="New Chapter Name" 
                            className="flex-1 px-2 py-1 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded outline-none"
                            onKeyDown={e => e.key === 'Enter' && addChapter(bIdx)}
                            autoFocus
                          />
                          <button onClick={() => addChapter(bIdx)} className="px-2 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded text-xs font-medium hover:opacity-90">
                            Add
                          </button>
                        </div>
                      </td>
                      <td colSpan={20} className="border-b border-zinc-200 dark:border-zinc-800"></td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {isEditing && (
                <tr>
                  <td colSpan={20} className="p-4 bg-zinc-50 dark:bg-zinc-800/20">
                    <div className="flex gap-2 max-w-sm mx-auto">
                      <input 
                        type="text" 
                        value={newBlockName} 
                        onChange={e => setNewBlockName(e.target.value)}
                        placeholder="New Block Name" 
                        className="flex-1 px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none"
                        onKeyDown={e => e.key === 'Enter' && addBlock()}
                      />
                      <button onClick={addBlock} className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-sm font-medium hover:opacity-90 flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Add Block
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

