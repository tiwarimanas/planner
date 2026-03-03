import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { AppData } from '../hooks/useAppData';
import { Send } from 'lucide-react';

interface AICoachProps {
  data: AppData;
}

export default function AICoach({ data }: AICoachProps) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    { role: 'model', text: "Hello! I'm your JEE Architect AI.\n\nI have access to your syllabus progress and test history.\n\nTry asking:\n- \"Analyze my weak areas in Physics.\"\n- \"Give me a revision plan for next week.\"\n- \"Explain the concept of Rotational Motion.\"" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const buildContext = () => {
    let context = "You are an expert JEE Coach. You have access to the student's data.\n\nDATA:\n";
    const syllabus = data.syllabus || {};
    const trackingCols = data.trackingCols || {};
    
    Object.keys(syllabus).forEach(sub => {
      let d = 0, t = 0;
      const blocks = syllabus[sub] || [];
      const cols = trackingCols[sub] || [];
      
      blocks.forEach((b: any) => b.chapters.forEach((c: string) => {
        t += cols.length;
        if (data.progress[sub]?.[c]) Object.values(data.progress[sub][c]).forEach(v => { if (v) d++ });
      }));
      context += `- ${sub} Completion: ${t ? Math.round((d / t) * 100) : 0}%\n`;
    });
    
    context += "\nRecent Scores (Total 300):\n";
    data.tests.slice(-3).forEach(t => context += `- ${t.date}: ${t.total} (P:${t.p} C:${t.c} M:${t.m})\n`);

    context += "\nRecent Learnings:\n";
    const recentLearnings = (data.learnings || []).slice(-10);
    recentLearnings.forEach(l => context += `- ${l.date} | ${l.subject} | ${l.chapter} | ${l.task} | ${l.completed ? 'Done' : 'Pending'}\n`);

    context += "\nINSTRUCTIONS:\n";
    context += "1. Be encouraging but strict about accuracy.\n";
    context += "2. If explaining a formula, ALWAYS use LaTeX math mode. Use $$...$$ for display equations and $...$ for inline equations.\n";
    context += "3. Format lists and bold text using Markdown.\n";
    context += "4. Keep answers concise unless asked for a detailed explanation.";

    return context;
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      // Use the server-side API key injection or client-side if available
      // Since we are in a browser, we should use the SDK with the key from env
      // Note: In a real production app, we should proxy this through our backend to hide the key
      // But for this "applet" environment, we can use the key directly as per instructions
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      // Convert history to Gemini format
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // Add current message
      history.push({ role: 'user', parts: [{ text: userMsg }] });

      const result = await ai.models.generateContent({ 
        model: "gemini-3-flash-preview",
        contents: history,
        config: {
          systemInstruction: buildContext()
        }
      });

      const response = result.text;

      setMessages(prev => [...prev, { role: 'model', text: response || 'No response' }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'model', text: `Error: ${err.message || 'Failed to connect to AI.'}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col fade-in pb-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex-1 flex flex-col overflow-hidden relative shadow-sm">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-br-sm' 
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-bl-sm'
              }`}>
                <div className="markdown-body">
                  <ReactMarkdown 
                    remarkPlugins={[remarkMath]} 
                    rehypePlugins={[rehypeKatex]}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-zinc-100 dark:bg-zinc-800 rounded-2xl px-4 py-3 border border-zinc-200 dark:border-zinc-700 rounded-bl-sm flex gap-1 items-center h-10">
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.32s]"></span>
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.16s]"></span>
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 z-10">
          <div className="flex gap-2 items-end">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              rows={1} 
              className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl outline-none focus:border-zinc-900 dark:focus:border-zinc-100 resize-none max-h-32 text-sm" 
              placeholder="Ask your AI coach..." 
            />
            <button 
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 w-12 h-11 rounded-xl hover:opacity-90 transition flex items-center justify-center shrink-0 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="text-[10px] text-zinc-400 mt-2 text-center">AI can make mistakes. Double check important calculations.</div>
        </div>
      </div>
    </div>
  );
}
