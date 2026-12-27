import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Send,
  Sparkles,
  Calendar,
  Clock,
  Bot,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { generateShiftSummary, isManagerRole, todayISO } from '../utils/helpers';
import type { ShiftTask } from '../types';
import { QuickModal } from './QuickModal';

export const TasksShiftTab: React.FC = () => {
  const {
    tasks,
    trips,
    users,
    currentUser,
    shiftNumber,
    postponements,
    services,
    addTask,
    toggleTaskComplete,
    sendTaskToSupervisor,
    updateCurrentShift,
  } = useApp();

  const [view, setView] = useState<'tasks' | 'assistant' | 'agenda'>('tasks');
  const [newOpen, setNewOpen] = useState(false);

  // Task form
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState('14:00');
  const [type, setType] = useState<ShiftTask['type']>('Call-Out');
  const [priority, setPriority] = useState<ShiftTask['priority']>('High');
  const [notes, setNotes] = useState('');

  // Shift assistant config
  const [shiftStart, setShiftStart] = useState(currentUser?.shiftStart || '08:00');
  const [shiftEnd, setShiftEnd] = useState(currentUser?.shiftEnd || '20:00');
  const [assistantDate, setAssistantDate] = useState(todayISO());
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState<{ q: string; a: string }[]>([]);

  // Supervisor pick
  const supervisors = useMemo(
    () => users.filter((u) => isManagerRole(u.jobTitle)),
    [users]
  );
  const [supervisorName, setSupervisorName] = useState(
    supervisors[0]?.name || 'Ashraf Salah'
  );

  const summary = useMemo(
    () =>
      generateShiftSummary({
        employeeName: currentUser?.name || 'Employee',
        shiftNumber: shiftNumber || 'SH-101',
        shiftStart,
        shiftEnd,
        date: assistantDate,
        trips,
        tasks,
        postponements,
        services,
      }),
    [currentUser, shiftNumber, shiftStart, shiftEnd, assistantDate, trips, tasks, postponements, services]
  );

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    addTask({
      title: title.trim(),
      date,
      time,
      type,
      priority,
      notes: notes.trim(),
      assignedBy: currentUser?.name || 'Staff',
    });
    setTitle('');
    setNotes('');
    setNewOpen(false);
  };

  const handleAskAssistant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.toLowerCase();
    let a = '';
    if (q.includes('delay')) {
      a = `There are ${summary.delayed} delayed trip(s) on ${assistantDate}. Check the Trips tab to send WhatsApp alerts immediately.`;
    } else if (q.includes('call') || q.includes('holiday') || q.includes('task')) {
      a = `${summary.tasksDone}/${summary.tasksTotal} tasks are completed, including ${summary.callOuts} call-out / holiday / non-working day task(s).`;
    } else if (q.includes('cancel') || q.includes('postpone')) {
      a = `${summary.cancelled} cancelled trip(s) logged, and ${summary.pendingPostponements} postponement request(s) currently await manager approval.`;
    } else if (q.includes('elderly') || q.includes('ambulance') || q.includes('medical')) {
      a = `Special assistance logged: ${summary.elderlyCount} elderly assistance and ${summary.ambulanceCount} ambulance request(s).`;
    } else {
      a = `12-hour shift summary (${shiftStart}–${shiftEnd}): ${summary.totalTrips} trips (${summary.completed} done, ${summary.active} active, ${summary.delayed} delayed), ${summary.tasksTotal} tasks. Handoff: ${summary.handoffNote}`;
    }
    setAnswers((prev) => [{ q: question.trim(), a }, ...prev]);
    setQuestion('');
  };

  const agendaItems = useMemo(() => {
    const t1 = trips
      .filter((t) => t.date === assistantDate)
      .map((t) => ({
        id: `a-trip-${t.id}`,
        time: t.departureTime,
        kind: 'Trip' as const,
        title: `${t.flightNumber} — ${t.customerName}`,
        sub: `${t.airline} • Gate ${t.gate} • ${t.status}`,
      }));
    const t2 = tasks
      .filter((t) => t.date === assistantDate)
      .map((t) => ({
        id: `a-task-${t.id}`,
        time: t.time,
        kind: 'Task' as const,
        title: t.title,
        sub: `${t.type} • Priority: ${t.priority}`,
      }));
    return [...t1, ...t2].sort((a, b) => a.time.localeCompare(b.time));
  }, [trips, tasks, assistantDate]);

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setView('tasks')}
          className={`rounded-xl py-2 text-[11px] font-extrabold transition ${
            view === 'tasks' ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
          }`}
        >
          📋 Tasks
        </button>
        <button
          type="button"
          onClick={() => setView('assistant')}
          className={`rounded-xl py-2 text-[11px] font-extrabold transition ${
            view === 'assistant' ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
          }`}
        >
          🤖 Smart Shift
        </button>
        <button
          type="button"
          onClick={() => setView('agenda')}
          className={`rounded-xl py-2 text-[11px] font-extrabold transition ${
            view === 'agenda' ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
          }`}
        >
          📅 Agenda
        </button>
      </div>

      {view === 'tasks' && (
        <div className="space-y-3">
          {/* Header actions */}
          <div className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-cairo-900">Shift Tasks & Call-Outs</h2>
                <p className="text-[11px] text-slate-500">
                  Assignments from shift start ({shiftStart}) to end ({shiftEnd})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewOpen(true)}
                className="rounded-xl bg-cairo-800 text-white px-3.5 py-2 text-xs font-extrabold flex items-center gap-1 shadow-soft"
              >
                <Plus className="w-3.5 h-3.5" /> New
              </button>
            </div>

            <div className="flex items-center gap-2 bg-cairo-50 rounded-2xl p-2.5">
              <span className="text-[11px] font-bold text-cairo-900 shrink-0">
                Supervisor on duty:
              </span>
              <select
                value={supervisorName}
                onChange={(e) => setSupervisorName(e.target.value)}
                className="flex-1 rounded-xl border border-cairo-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-cairo-900"
              >
                {supervisors.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.jobTitle})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {tasks.map((task) => (
            <div
              key={task.id}
              className={`rounded-3xl border p-4 shadow-soft space-y-2.5 transition ${
                task.completed ? 'bg-slate-50 border-slate-200 opacity-80' : 'bg-white border-slate-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleTaskComplete(task.id)}
                  className="mt-0.5 text-cairo-700 shrink-0"
                >
                  {task.completed ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-extrabold ${task.completed ? 'line-through text-slate-500' : 'text-cairo-900'}`}>
                    {task.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="text-[10px] font-bold bg-cairo-50 text-cairo-800 px-2 py-0.5 rounded-full">
                      {task.type}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        task.priority === 'Urgent'
                          ? 'bg-red-100 text-red-700'
                          : task.priority === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">
                      📅 {task.date} • 🕒 {task.time}
                    </span>
                  </div>
                  {task.notes && (
                    <p className="text-[11px] text-slate-600 mt-1.5">{task.notes}</p>
                  )}
                </div>
              </div>

              {/* Prominent Send to Direct Supervisor button */}
              {task.sentToSupervisor ? (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] font-bold text-emerald-800">
                  ✅ Sent to {task.supervisorName} at {task.sentAt}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => sendTaskToSupervisor(task.id, supervisorName)}
                  className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-soft hover:brightness-105"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send to Direct Supervisor ({supervisorName})
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {view === 'assistant' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-cairo-900 to-cairo-700 text-white p-4 space-y-3 shadow-card">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5 text-gold-400" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold">Intelligent 12-Hour Shift Assistant</h2>
                <p className="text-[11px] text-sky-100">
                  Set your exact shift window for a smart operational summary
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-slate-900">
              <input
                type="date"
                value={assistantDate}
                onChange={(e) => setAssistantDate(e.target.value)}
                className="rounded-xl px-2 py-2 text-[11px] font-bold"
              />
              <input
                type="time"
                value={shiftStart}
                onChange={(e) => {
                  setShiftStart(e.target.value);
                  updateCurrentShift(e.target.value, shiftEnd, shiftNumber);
                }}
                className="rounded-xl px-2 py-2 text-[11px] font-bold"
              />
              <input
                type="time"
                value={shiftEnd}
                onChange={(e) => {
                  setShiftEnd(e.target.value);
                  updateCurrentShift(shiftStart, e.target.value, shiftNumber);
                }}
                className="rounded-xl px-2 py-2 text-[11px] font-bold"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="rounded-2xl bg-white/10 p-2">
                <div className="text-lg font-black">{summary.totalTrips}</div>
                <div className="text-[10px] text-sky-100">Trips</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-2">
                <div className="text-lg font-black text-amber-300">{summary.callOuts}</div>
                <div className="text-[10px] text-sky-100">Call-Outs</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-2">
                <div className="text-lg font-black text-emerald-300">{summary.completed}</div>
                <div className="text-[10px] text-sky-100">Completed</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-cairo-900">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Auto-Generated Shift Report
            </div>
            <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
              {summary.highlights.map((h, i) => (
                <li key={i} className="rounded-xl bg-cairo-50/70 px-3 py-2">
                  {h}
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
              <strong>🤝 Next-Shift Handoff:</strong> {summary.handoffNote}
            </div>
          </div>

          {/* Interactive Q&A */}
          <form onSubmit={handleAskAssistant} className="flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about delays, call-outs, cancels, medical..."
              className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs focus:border-cairo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-2xl bg-cairo-800 text-white px-4 py-2.5 text-xs font-extrabold"
            >
              Ask
            </button>
          </form>

          {answers.map((item, idx) => (
            <div key={idx} className="rounded-2xl bg-white border border-slate-100 p-3 space-y-1 text-xs">
              <div className="font-bold text-slate-500">You: {item.q}</div>
              <div className="font-semibold text-cairo-900">🤖 {item.a}</div>
            </div>
          ))}
        </div>
      )}

      {view === 'agenda' && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-white border border-slate-100 shadow-card p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-cairo-900">
              <Calendar className="w-4 h-4 text-cairo-600" />
              Shift Agenda
            </div>
            <input
              type="date"
              value={assistantDate}
              onChange={(e) => setAssistantDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold"
            />
          </div>
          {agendaItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-slate-100 shadow-soft p-3.5 flex items-center gap-3"
            >
              <div className="w-14 text-center rounded-xl bg-cairo-50 py-2 shrink-0">
                <Clock className="w-3 h-3 text-cairo-600 mx-auto" />
                <div className="text-xs font-black text-cairo-900">{item.time}</div>
              </div>
              <div className="min-w-0 flex-1">
                <span
                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                    item.kind === 'Trip'
                      ? 'bg-sky-100 text-cairo-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.kind}
                </span>
                <div className="text-xs font-extrabold text-slate-900 mt-1 truncate">
                  {item.title}
                </div>
                <div className="text-[11px] text-slate-500">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Task / Call-Out Modal */}
      <QuickModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New Task / Off-Hours Call-Out"
        subtitle="Log regular, unscheduled, non-working day, or public holiday assignments"
      >
        <form onSubmit={handleAddTask} className="space-y-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task Title *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ShiftTask['type'])}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"
            >
              <option value="Regular">Regular Shift</option>
              <option value="Call-Out">Off-Hours Call-Out</option>
              <option value="Non-Working Day">Non-Working Day</option>
              <option value="Public Holiday">Public Holiday</option>
              <option value="Emergency">Emergency</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as ShiftTask['priority'])}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
            />
          </div>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Details, gate, passenger, or justification..."
            className="w-full rounded-xl border border-slate-200 p-3 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold"
          >
            Save Task
          </button>
        </form>
      </QuickModal>
    </div>
  );
};
