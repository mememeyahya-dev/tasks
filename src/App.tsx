import React, { useState, useEffect } from 'react';
import { Task, NewTask } from './types';
import { format, isToday, parseISO, startOfToday } from 'date-fns';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Calendar as CalendarIcon, 
  LayoutDashboard, 
  ChevronRight,
  RefreshCw,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DynamicIcon } from './components/DynamicIcon';
import { suggestTaskGlyph } from './services/geminiService';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState<NewTask>({
    title: '',
    description: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    status: 'todo',
    glyph: 'Circle'
  });

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;
    const suggestedGlyph = await suggestTaskGlyph(newTask.title, newTask.description);
    const taskToSend = { ...newTask, glyph: suggestedGlyph };
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskToSend)
      });
      const savedTask = await res.json();
      setTasks([...tasks, savedTask]);
      setIsAdding(false);
      setNewTask({
        title: '',
        description: '',
        dueDate: format(new Date(), 'yyyy-MM-dd'),
        status: 'todo',
        glyph: 'Circle'
      });
    } catch (err) {
      console.error("Failed to add task", err);
    }
  };

  const toggleTask = async (task: Task) => {
    const newStatus = task.status === 'todo' ? 'done' : 'todo';
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    } catch (err) {
      console.error("Failed to update task", err);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  const todayTasks = tasks.filter(t => t.dueDate && isToday(parseISO(t.dueDate)));
  const upcomingTasks = tasks.filter(t => t.dueDate && parseISO(t.dueDate) > startOfToday()).slice(0, 4);

  return (
    <div className="min-h-screen bg-kindle-bg text-kindle-ink p-8 md:p-12 flex flex-col font-sans max-w-6xl mx-auto border-x border-black/5">
      {/* Header Section */}
      <header className="flex justify-between items-baseline border-b-[3px] border-black pb-8 mb-10">
        <div>
          <h1 className="text-6xl md:text-8xl font-serif italic tracking-tighter leading-none">Intention.</h1>
          <p className="mt-4 uppercase tracking-[0.3em] text-[10px] font-bold opacity-60">The Daily Protocol / Kindle Edition v1.0</p>
        </div>
        <div className="text-right flex flex-col items-end">
          <div className="text-2xl md:text-4xl font-serif italic mb-1">{format(new Date(), 'MMM dd')}</div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${loading ? 'bg-orange-500 animate-pulse' : 'bg-black'}`}></span>
            <span className="text-[10px] uppercase tracking-widest font-extrabold">{loading ? 'Syncing...' : 'Status: Synced'}</span>
          </div>
        </div>
      </header>

      {/* Adding Section - Integrates into flow */}
      <div className="mb-8">
        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-4 border-2 border-dashed border-black/20 hover:border-black/50 text-xs uppercase tracking-widest font-black opacity-40 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={14} /> New Objective
          </button>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 border-2 border-black mb-8 bg-white"
          >
            <form onSubmit={handleAddTask} className="flex flex-col gap-6">
              <input 
                autoFocus
                placeholder="WHAT NEEDS DOING?"
                className="w-full bg-transparent text-3xl font-serif italic border-b border-black/20 focus:border-black focus:outline-none placeholder:opacity-20 py-2"
                value={newTask.title}
                onChange={e => setNewTask({...newTask, title: e.target.value})}
              />
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <input 
                  type="date"
                  className="bg-transparent font-bold text-xs uppercase tracking-widest border border-black px-2 py-1"
                  value={newTask.dueDate || ''}
                  onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                />
                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-[10px] font-black uppercase tracking-widest border border-black/20">Cancel</button>
                  <button type="submit" className="px-4 py-2 text-[10px] font-black uppercase tracking-widest bg-black text-white">Create</button>
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 flex-1">
        
        {/* Sidebar: Calendar & Upcoming */}
        <aside className="col-span-1 md:col-span-4 space-y-12 md:border-r border-black/5 md:pr-8">
          <section>
            <h3 className="text-xs uppercase tracking-widest font-extrabold mb-6 flex justify-between items-center bg-black text-white px-2 py-1">
              <span>Next 48 Hours</span>
              <span className="opacity-60">/ {upcomingTasks.length.toString().padStart(2, '0')}</span>
            </h3>
            <div className="space-y-8">
              {upcomingTasks.length === 0 ? (
                <p className="text-[10px] font-serif italic opacity-30 uppercase tracking-widest">No horizon ahead.</p>
              ) : (
                upcomingTasks.map(task => (
                  <div key={task.id} className="flex gap-4">
                    <span className="text-4xl md:text-5xl font-serif italic opacity-20 shrink-0">
                      {task.dueDate ? format(parseISO(task.dueDate), 'dd') : '--'}
                    </span>
                    <div className="pt-2 overflow-hidden">
                      <p className="font-bold text-sm leading-tight uppercase truncate">{task.title}</p>
                      <p className="text-[10px] italic font-serif opacity-50 mt-1 uppercase truncate">
                        {task.description || 'Routine Activity'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="pt-8">
            <div className="border-t border-black/10 pt-8">
              <h3 className="text-xs uppercase tracking-widest font-extrabold mb-4">Momentum</h3>
              <div className="flex gap-1 h-3 items-end bg-black/5 p-1">
                {[1,1,1,1,1,1,1].map((_, i) => (
                    <div 
                      key={i}
                      className={`flex-1 h-full ${i < (7 - tasks.filter(t => t.status === 'todo').length % 7) ? 'bg-black' : 'bg-black/10'}`}
                    ></div>
                ))}
              </div>
              <p className="text-[10px] mt-3 opacity-50 uppercase tracking-tighter font-extrabold">
                {tasks.filter(t => t.status === 'todo').length} PRIMARY OBJECTIVES REMAINING
              </p>
            </div>
          </section>
        </aside>

        {/* Main: Task Feed */}
        <main className="col-span-1 md:col-span-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xs uppercase tracking-[0.4em] font-black">Primary Objectives</h2>
            <div className="h-[1px] flex-1 mx-4 bg-black/10"></div>
            <span className="text-xs font-serif italic opacity-40">Today</span>
          </div>

          <div className="space-y-0 divide-y divide-black/5">
            {todayTasks.length === 0 ? (
              <div className="py-20 text-center opacity-20">
                <p className="text-3xl font-serif italic mb-2 tracking-tighter">White space.</p>
                <p className="text-[10px] uppercase font-black tracking-widest">No active protocols for today</p>
              </div>
            ) : (
              todayTasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={() => toggleTask(task)} onDelete={() => deleteTask(task.id)} />
              ))
            )}
          </div>

          {/* Secondary Feed */}
          {tasks.filter(t => !isToday(parseISO(t.dueDate || '')) && t.status === 'todo' && parseISO(t.dueDate || '') < startOfToday()).length > 0 && (
              <div className="mt-12">
                <div className="flex items-center mb-4 opacity-30">
                  <h2 className="text-xs uppercase tracking-[0.4em] font-black shrink-0">Backlog</h2>
                  <div className="h-[1px] flex-1 ml-4 bg-black"></div>
                </div>
                <div className="space-y-0 divide-y divide-black/5">
                  {tasks.filter(t => !isToday(parseISO(t.dueDate || '')) && t.status === 'todo' && parseISO(t.dueDate || '') < startOfToday()).map(task => (
                    <TaskItem key={task.id} task={task} onToggle={() => toggleTask(task)} onDelete={() => deleteTask(task.id)} />
                  ))}
                </div>
              </div>
          )}
        </main>
      </div>

      {/* Footer Details */}
      <footer className="mt-auto pt-8 border-t border-black/10 flex flex-wrap justify-between items-center gap-4 text-[9px] uppercase tracking-[0.2em] font-black opacity-40">
        <div>System v1.0.4 / Active Protocol</div>
        <div>E-Ink Optimized — Syncing via Native Edge</div>
        <div className="flex gap-4">
          <button onClick={fetchTasks} className="hover:text-black hover:opacity-100 transition-opacity">Manual Sync</button>
          <span>Offline Capable</span>
        </div>
      </footer>
    </div>
  );
}

function TaskItem({ task, onToggle, onDelete }: { task: Task, onToggle: () => void, onDelete: () => void }) {
  const isActive = task.status === 'todo';
  
  return (
    <div 
      className={`group px-2 py-6 flex items-center justify-between transition-all border-l-0 hover:border-l-4 border-black ${!isActive ? 'opacity-25' : 'hover:bg-black/5'}`}
    >
      <div className="flex items-center gap-6">
        <button 
          onClick={onToggle}
          className={`w-8 h-8 md:w-10 md:h-10 border-2 border-black flex items-center justify-center transition-all ${!isActive ? 'bg-black' : 'group-hover:bg-kindle-bg'}`}
        >
          {!isActive ? <div className="w-4 h-4 bg-white"></div> : <div className="w-4 h-4 bg-black/0 group-hover:bg-black/10"></div>}
        </button>
        <div>
          <div className="flex items-center gap-3">
            <DynamicIcon name={task.glyph} size={14} strokeWidth={3} className="opacity-40" />
            <p className={`text-xl md:text-2xl font-serif italic tracking-tight leading-none ${!isActive ? 'line-through' : ''}`}>
              {task.title}
            </p>
          </div>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-60 mt-2">
            {task.description || 'Objective'} / {task.dueDate ? format(parseISO(task.dueDate), 'MMM dd') : 'No Limit'}
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
         <button 
          onClick={onDelete}
          className="p-2 hover:bg-black hover:text-white transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
