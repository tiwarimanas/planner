import { AppData } from '../hooks/useAppData';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale } from 'chart.js';
import { Radar, Line } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale);

interface DashboardProps {
  data: AppData;
  updateData: (d: AppData) => void;
}

export default function Dashboard({ data, updateData }: DashboardProps) {
  const subjects = Object.keys(data.syllabus || {});
  
  const calculateProgress = (sub: string) => {
    let total = 0;
    let done = 0;
    
    const blocks = data.syllabus?.[sub] || [];
    const cols = data.trackingCols?.[sub] || [];

    blocks.forEach((block: any) => {
      block.chapters.forEach((chap: string) => {
        total += cols.length;
        if (data.progress[sub]?.[chap]) {
          cols.forEach((col: string) => {
            if (data.progress[sub][chap][col]) done++;
          });
        }
      });
    });

    return total === 0 ? 0 : Math.round((done / total) * 100);
  };

  const progressData = subjects.map(calculateProgress);
  const recentTests = data.tests.slice(-5);
  const avgScore = recentTests.length 
    ? Math.round(recentTests.reduce((a, b) => a + b.total, 0) / recentTests.length) 
    : 0;

  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? '#333' : '#e0e0e0';
  const textColor = isDark ? '#a1a1a1' : '#666';

  const radarData = {
    labels: subjects,
    datasets: [{
      label: 'Progress',
      data: progressData,
      backgroundColor: isDark ? 'rgba(237, 237, 237, 0.1)' : 'rgba(24, 24, 27, 0.1)',
      borderColor: isDark ? '#ededed' : '#18181b',
      borderWidth: 2,
      pointBackgroundColor: isDark ? '#ededed' : '#18181b'
    }]
  };

  const lineData = {
    labels: data.tests.slice(-10).map(t => t.date.slice(5)),
    datasets: [{
      label: 'Score',
      data: data.tests.slice(-10).map(t => t.total),
      borderColor: isDark ? '#ededed' : '#18181b',
      tension: 0.3,
      pointRadius: 3
    }]
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {subjects.map((sub, i) => (
          <div key={sub} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between h-24 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-zinc-500">{sub}</span>
            <span className="text-2xl font-serif text-zinc-900 dark:text-zinc-100">{progressData[i]}%</span>
          </div>
        ))}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between h-24 shadow-sm border-l-4 border-l-zinc-800 dark:border-l-zinc-200">
          <span className="text-[10px] uppercase font-bold text-zinc-500">Avg Score</span>
          <span className="text-2xl font-serif text-zinc-900 dark:text-zinc-100">{avgScore}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 h-80 flex flex-col shadow-sm">
          <h3 className="font-serif text-lg mb-2 text-zinc-900 dark:text-zinc-100">Subject Balance</h3>
          <div className="flex-1 relative w-full h-full">
            <Radar data={radarData} options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: gridColor }, pointLabels: { color: textColor, font: { size: 11 } } } },
              plugins: { legend: { display: false } }
            }} />
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 h-80 flex flex-col shadow-sm">
          <h3 className="font-serif text-lg mb-2 text-zinc-900 dark:text-zinc-100">Score Trend</h3>
          <div className="flex-1 relative w-full h-full">
            <Line data={lineData} options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: { y: { min: 0, max: 300, grid: { color: gridColor }, ticks: { color: textColor } }, x: { grid: { display: false }, ticks: { color: textColor } } },
              plugins: { legend: { display: false } }
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}
