import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  UserAccount,
  TripRecord,
  PostponementRequest,
  ShiftTask,
  ChatGroup,
  ChatMessage,
  VacationRequest,
  ColleagueUpdateRequest,
  Greeting,
  SpecialServiceRequest,
  TrackedFlight,
  MissingDataEntry,
  Language,
  ActiveTab,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_TRIPS,
  INITIAL_POSTPONEMENTS,
  INITIAL_TASKS,
  INITIAL_GROUPS,
  INITIAL_MESSAGES,
  INITIAL_VACATIONS,
  INITIAL_GREETINGS,
  INITIAL_SERVICES,
  INITIAL_TRACKED_FLIGHTS,
  INITIAL_MISSING_DATA,
} from '../data/seed';
import { isManagerRole } from '../utils/helpers';

const STORAGE_KEY = 'cairo_servce_now_db_v1';

interface PersistedState {
  users: UserAccount[];
  trips: TripRecord[];
  postponements: PostponementRequest[];
  tasks: ShiftTask[];
  groups: ChatGroup[];
  messages: ChatMessage[];
  vacations: VacationRequest[];
  colleagueUpdates: ColleagueUpdateRequest[];
  greetings: Greeting[];
  services: SpecialServiceRequest[];
  trackedFlights: TrackedFlight[];
  missingData: MissingDataEntry[];
  downloadCount: number;
}

const defaultState = (): PersistedState => ({
  users: INITIAL_USERS,
  trips: INITIAL_TRIPS,
  postponements: INITIAL_POSTPONEMENTS,
  tasks: INITIAL_TASKS,
  groups: INITIAL_GROUPS,
  messages: INITIAL_MESSAGES,
  vacations: INITIAL_VACATIONS,
  colleagueUpdates: [],
  greetings: INITIAL_GREETINGS,
  services: INITIAL_SERVICES,
  trackedFlights: INITIAL_TRACKED_FLIGHTS,
  missingData: INITIAL_MISSING_DATA,
  downloadCount: 1428,
});

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

export interface ToastNotice {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

interface AppContextValue extends PersistedState {
  currentUser: UserAccount | null;
  shiftNumber: string;
  setShiftNumber: (v: string) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  activeTab: ActiveTab;
  setActiveTab: (t: ActiveTab) => void;
  globalSearch: string;
  setGlobalSearch: (s: string) => void;
  isManager: boolean;
  toasts: ToastNotice[];
  notify: (text: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (name: string, password: string, securityStatement: string, roleHint?: string) => { ok: boolean; error?: string };
  register: (user: Omit<UserAccount, 'id' | 'shiftSchedule' | 'shiftStart' | 'shiftEnd' | 'vacationTotal' | 'vacationUsed' | 'avatarEmoji' | 'online'>) => { ok: boolean; error?: string };
  logout: () => void;
  updateCurrentShift: (start: string, end: string, shiftNum: string) => void;
  incrementDownloadCount: () => void;

  // Trips
  addTrip: (trip: Omit<TripRecord, 'id'>) => void;
  updateTrip: (id: string, patch: Partial<TripRecord>) => void;
  completeTrip: (id: string, summary: string) => void;
  assignTripStaff: (tripId: string, staffId: string) => void;

  // Postponements
  addPostponementRequest: (req: Omit<PostponementRequest, 'id' | 'createdAt' | 'status'>) => void;
  approvePostponement: (reqId: string) => void;
  rejectPostponement: (reqId: string) => void;

  // Tasks
  addTask: (task: Omit<ShiftTask, 'id' | 'completed' | 'sentToSupervisor'>) => void;
  toggleTaskComplete: (id: string) => void;
  sendTaskToSupervisor: (id: string, supervisorName: string) => void;

  // Chat
  sendMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp' | 'senderId' | 'senderName' | 'senderPhone'>) => void;
  createGroup: (name: string, description: string, memberIds: string[]) => { ok: boolean; error?: string };
  broadcastRapidAlert: (text: string) => void;

  // People & Vacations & Greetings
  updateColleague: (id: string, patch: Partial<UserAccount>) => void;
  deleteColleague: (id: string) => { ok: boolean; error?: string };
  replaceColleague: (id: string, replacement: Partial<UserAccount>) => void;
  addColleagueUpdateRequest: (req: Omit<ColleagueUpdateRequest, 'id' | 'status' | 'createdAt'>) => void;
  applyColleagueUpdateRequest: (id: string) => void;
  addVacationRequest: (req: Omit<VacationRequest, 'id' | 'status'>) => void;
  reviewVacation: (id: string, decision: 'Approved' | 'Rejected') => void;
  addGreeting: (g: Omit<Greeting, 'id' | 'timestamp' | 'fromName'>) => void;

  // Services & Flights & Missing Data
  addSpecialService: (s: Omit<SpecialServiceRequest, 'id' | 'createdAt' | 'status' | 'createdBy'>) => void;
  updateServiceStatus: (id: string, status: SpecialServiceRequest['status']) => void;
  advanceFlightProgress: (id: string) => void;
  addTrackedFlight: (f: Omit<TrackedFlight, 'id'>) => void;
  addMissingData: (d: Omit<MissingDataEntry, 'id' | 'createdAt' | 'createdBy'>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('cairo_servce_user_id');
    } catch {
      return null;
    }
  });
  const [shiftNumber, setShiftNumberState] = useState<string>(() => {
    try {
      return localStorage.getItem('cairo_servce_shift_num') || '';
    } catch {
      return '';
    }
  });
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('trips');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota safe fallback
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const isManager = isManagerRole(currentUser?.jobTitle);

  const setShiftNumber = (v: string) => {
    setShiftNumberState(v);
    try {
      localStorage.setItem('cairo_servce_shift_num', v);
    } catch {
      // ignore
    }
  };

  const notify = (text: string, tone: ToastNotice['tone'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const nowTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const nowStamp = () => {
    const d = new Date();
    return `${d.toISOString().split('T')[0]} ${nowTime()}`;
  };

  const login: AppContextValue['login'] = (name, password, securityStatement) => {
    const cleanName = name.trim().toLowerCase();
    const user = state.users.find(
      (u) => u.name.trim().toLowerCase() === cleanName
    );
    if (!user) {
      return { ok: false, error: 'Account not found. Try "First-time login" or demo user "Ashraf Salah".' };
    }
    if (user.password !== password) {
      return { ok: false, error: 'Incorrect password.' };
    }
    if (
      securityStatement.trim() &&
      user.securityStatement.trim().toLowerCase() !== securityStatement.trim().toLowerCase()
    ) {
      return { ok: false, error: 'Security Statement does not match our records.' };
    }
    if (!securityStatement.trim()) {
      return { ok: false, error: 'Please enter your Security Statement for authorized access.' };
    }
    setCurrentUserId(user.id);
    try {
      localStorage.setItem('cairo_servce_user_id', user.id);
    } catch {
      // ignore
    }
    notify(`Welcome aboard, ${user.name}!`, 'success');
    return { ok: true };
  };

  const register: AppContextValue['register'] = (data) => {
    if (state.users.some((u) => u.name.trim().toLowerCase() === data.name.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this name already exists.' };
    }
    const newUser: UserAccount = {
      ...data,
      id: `u-${Date.now()}`,
      shiftSchedule: 'Morning A (08:00 - 20:00)',
      shiftStart: '08:00',
      shiftEnd: '20:00',
      vacationTotal: 21,
      vacationUsed: 0,
      avatarEmoji: isManagerRole(data.jobTitle) ? '👨‍💼' : '🧑‍💼',
      online: true,
    };
    setState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
    notify('Account saved! Please sign in with Name, Password & Security Statement.', 'success');
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    try {
      localStorage.removeItem('cairo_servce_user_id');
    } catch {
      // ignore
    }
  };

  const updateCurrentShift = (start: string, end: string, shiftNum: string) => {
    setShiftNumber(shiftNum);
    if (!currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUserId
          ? { ...u, shiftStart: start, shiftEnd: end, shiftSchedule: `Shift (${start} - ${end})` }
          : u
      ),
    }));
    notify('Shift schedule updated!', 'success');
  };

  const incrementDownloadCount = () => {
    setState((prev) => ({ ...prev, downloadCount: prev.downloadCount + 1 }));
    notify('App download count updated.', 'success');
  };

  // Trips
  const addTrip: AppContextValue['addTrip'] = (trip) => {
    const newTrip: TripRecord = { ...trip, id: `TRP-${Math.floor(200 + Math.random() * 799)}` };
    setState((prev) => ({ ...prev, trips: [newTrip, ...prev.trips] }));
    notify(`Trip ${newTrip.flightNumber} added to Daily Schedule.`, 'success');
  };

  const updateTrip = (id: string, patch: Partial<TripRecord>) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const completeTrip = (id: string, summary: string) => {
    updateTrip(id, { status: 'Completed', serviceSummary: summary });
    notify('Service summary saved & trip completed!', 'success');
  };

  const assignTripStaff = (tripId: string, staffId: string) => {
    const staff = state.users.find((u) => u.id === staffId);
    if (!staff) return;
    updateTrip(tripId, { staffId: staff.id, staffName: staff.name });
    notify(`Assigned ${staff.name} to trip.`, 'success');
  };

  // Postponements
  const addPostponementRequest: AppContextValue['addPostponementRequest'] = (req) => {
    const item: PostponementRequest = {
      ...req,
      id: `POST-${Date.now().toString().slice(-4)}`,
      createdAt: nowStamp(),
      status: 'Pending',
    };
    setState((prev) => ({
      ...prev,
      postponements: [item, ...prev.postponements],
      trips: req.tripId
        ? prev.trips.map((t) =>
            t.id === req.tripId ? { ...t, status: 'Delayed', delayReason: req.reason } : t
          )
        : prev.trips,
    }));
    notify(`Postponement request sent to Manager for ${req.flightNumber}.`, 'warning');
  };

  const approvePostponement = (reqId: string) => {
    const managerName = currentUser?.name || 'Manager';
    const resolvedAt = nowStamp();
    setState((prev) => {
      const target = prev.postponements.find((p) => p.id === reqId);
      return {
        ...prev,
        postponements: prev.postponements.map((p) =>
          p.id === reqId
            ? { ...p, status: 'Cancelled', resolvedByManager: managerName, resolvedAt }
            : p
        ),
        trips: target
          ? prev.trips.map((t) =>
              t.id === target.tripId || t.flightNumber === target.flightNumber
                ? { ...t, status: 'Cancelled', cancelledBy: managerName, cancelledAt: resolvedAt }
                : t
            )
          : prev.trips,
      };
    });
    notify(`Marked CANCELLED by ${managerName} on ${resolvedAt}.`, 'danger');
  };

  const rejectPostponement = (reqId: string) => {
    const managerName = currentUser?.name || 'Manager';
    setState((prev) => ({
      ...prev,
      postponements: prev.postponements.map((p) =>
        p.id === reqId
          ? { ...p, status: 'Rejected', resolvedByManager: managerName, resolvedAt: nowStamp() }
          : p
      ),
    }));
    notify('Postponement request declined.', 'info');
  };

  // Tasks
  const addTask: AppContextValue['addTask'] = (task) => {
    const newTask: ShiftTask = {
      ...task,
      id: `TSK-${Date.now().toString().slice(-4)}`,
      completed: false,
      sentToSupervisor: false,
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    notify(`Task "${newTask.title}" added.`, 'success');
  };

  const toggleTaskComplete = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const sendTaskToSupervisor = (id: string, supervisorName: string) => {
    const task = state.tasks.find((t) => t.id === id);
    const time = nowTime();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, sentToSupervisor: true, supervisorName, sentAt: time } : t
      ),
      messages: task
        ? [
            ...prev.messages,
            {
              id: `m-${Date.now()}`,
              channelId: 'rapid',
              senderId: currentUser?.id || 'sys',
              senderName: currentUser?.name || 'Staff',
              senderPhone: currentUser?.primaryPhone || '',
              text: `📋 Task Sent to ${supervisorName}: [${task.type}] ${task.title} (${task.date} ${task.time}) — ${task.notes}`,
              timestamp: time,
            },
          ]
        : prev.messages,
    }));
    notify(`Sent to Direct Supervisor (${supervisorName})!`, 'success');
  };

  // Chat
  const sendMessage: AppContextValue['sendMessage'] = (msg) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      senderId: currentUser?.id || 'u0',
      senderName: currentUser?.name || 'Guest',
      senderPhone: currentUser?.primaryPhone || '',
      timestamp: nowTime(),
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, newMsg] }));
  };

  const createGroup: AppContextValue['createGroup'] = (name, description, memberIds) => {
    const unique = Array.from(new Set([currentUser?.id || 'u1', ...memberIds]));
    if (unique.length > 10) {
      return { ok: false, error: 'A group chat can contain a maximum of 10 members.' };
    }
    if (!name.trim()) {
      return { ok: false, error: 'Please enter a group name.' };
    }
    const group: ChatGroup = {
      id: `g-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'CairoServce Now team channel',
      memberIds: unique,
      createdBy: currentUser?.id || 'u1',
    };
    setState((prev) => ({ ...prev, groups: [group, ...prev.groups] }));
    notify(`Group "${group.name}" created (${unique.length}/10 members).`, 'success');
    return { ok: true };
  };

  const broadcastRapidAlert = (text: string) => {
    sendMessage({ channelId: 'rapid', text: `🚨 URGENT: ${text}`, isUrgent: true });
    notify('Rapid alert broadcast to all users on shift!', 'danger');
  };

  // People & Vacations & Greetings
  const updateColleague = (id: string, patch: Partial<UserAccount>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== id) return u;
        const nextTitle = patch.jobTitle || u.jobTitle;
        return {
          ...u,
          ...patch,
          avatarEmoji: patch.avatarEmoji || (patch.jobTitle ? (isManagerRole(nextTitle) ? '👨‍💼' : '🧑‍💼') : u.avatarEmoji),
        };
      }),
      trips: patch.name
        ? prev.trips.map((t) => (t.staffId === id ? { ...t, staffName: patch.name! } : t))
        : prev.trips,
      vacations: patch.name
        ? prev.vacations.map((v) => (v.userId === id ? { ...v, userName: patch.name! } : v))
        : prev.vacations,
    }));
    notify('Account information updated!', 'success');
  };

  const deleteColleague: AppContextValue['deleteColleague'] = (id) => {
    if (state.users.length <= 1) {
      notify('Cannot delete the last remaining account.', 'danger');
      return { ok: false, error: 'Cannot delete the last remaining account.' };
    }
    if (id === currentUserId) {
      notify('Cannot delete the account you are currently logged in with.', 'warning');
      return { ok: false, error: 'Cannot delete your currently logged-in account.' };
    }
    const target = state.users.find((u) => u.id === id);
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
      groups: prev.groups.map((g) => ({
        ...g,
        memberIds: g.memberIds.filter((mid) => mid !== id),
      })),
    }));
    notify(`Deleted account: ${target?.name || 'Colleague'}.`, 'danger');
    return { ok: true };
  };

  const replaceColleague = (id: string, replacement: Partial<UserAccount>) => {
    const cleanPatch: Partial<UserAccount> = {
      ...replacement,
      avatarEmoji: replacement.jobTitle
        ? isManagerRole(replacement.jobTitle)
          ? '👨‍💼'
          : '🧑‍💼'
        : undefined,
    };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...cleanPatch } : u)),
      trips: replacement.name
        ? prev.trips.map((t) => (t.staffId === id ? { ...t, staffName: replacement.name! } : t))
        : prev.trips,
      vacations: replacement.name
        ? prev.vacations.map((v) => (v.userId === id ? { ...v, userName: replacement.name! } : v))
        : prev.vacations,
    }));
    notify(`Account replaced with ${replacement.name || 'new colleague'}!`, 'success');
  };

  const addColleagueUpdateRequest: AppContextValue['addColleagueUpdateRequest'] = (req) => {
    const item: ColleagueUpdateRequest = {
      ...req,
      id: `UPD-${Date.now().toString().slice(-4)}`,
      status: 'Pending',
      createdAt: nowStamp(),
    };
    setState((prev) => ({ ...prev, colleagueUpdates: [item, ...prev.colleagueUpdates] }));
    notify('Update request submitted for review.', 'info');
  };

  const applyColleagueUpdateRequest = (id: string) => {
    const req = state.colleagueUpdates.find((r) => r.id === id);
    if (!req) return;
    setState((prev) => ({
      ...prev,
      colleagueUpdates: prev.colleagueUpdates.map((r) =>
        r.id === id ? { ...r, status: 'Applied' } : r
      ),
      users: prev.users.map((u) =>
        u.id === req.colleagueId ? { ...u, [req.field]: req.newValue } : u
      ),
    }));
    notify(`Updated ${req.colleagueName}'s ${req.field}.`, 'success');
  };

  const addVacationRequest: AppContextValue['addVacationRequest'] = (req) => {
    const item: VacationRequest = {
      ...req,
      id: `VAC-${Date.now().toString().slice(-4)}`,
      status: 'Pending',
    };
    setState((prev) => ({ ...prev, vacations: [item, ...prev.vacations] }));
    notify('Vacation request submitted!', 'success');
  };

  const reviewVacation = (id: string, decision: 'Approved' | 'Rejected') => {
    const reviewer = currentUser?.name || 'Manager';
    setState((prev) => {
      const target = prev.vacations.find((v) => v.id === id);
      return {
        ...prev,
        vacations: prev.vacations.map((v) =>
          v.id === id ? { ...v, status: decision, reviewedBy: reviewer } : v
        ),
        users:
          decision === 'Approved' && target
            ? prev.users.map((u) =>
                u.id === target.userId
                  ? { ...u, vacationUsed: Math.min(u.vacationTotal, u.vacationUsed + target.days) }
                  : u
              )
            : prev.users,
      };
    });
    notify(`Vacation ${decision.toLowerCase()} by ${reviewer}.`, decision === 'Approved' ? 'success' : 'warning');
  };

  const addGreeting: AppContextValue['addGreeting'] = (g) => {
    const item: Greeting = {
      ...g,
      id: `GRT-${Date.now()}`,
      fromName: currentUser?.name || 'Colleague',
      timestamp: nowStamp(),
    };
    setState((prev) => ({ ...prev, greetings: [item, ...prev.greetings] }));
    notify(`Greeting sent to ${g.toName}! ${g.emojis}`, 'success');
  };

  // Services, Flight Tracker & Missing Data
  const addSpecialService: AppContextValue['addSpecialService'] = (s) => {
    const item: SpecialServiceRequest = {
      ...s,
      id: `SRV-${Date.now().toString().slice(-4)}`,
      createdAt: nowStamp(),
      status: s.serviceType === 'Ambulance' ? 'Dispatched' : 'Requested',
      createdBy: currentUser?.name || 'Staff',
    };
    setState((prev) => ({ ...prev, services: [item, ...prev.services] }));
    notify(
      s.serviceType === 'Ambulance'
        ? '🚑 Ambulance alert dispatched immediately!'
        : '♿ Elderly assistance request logged!',
      s.serviceType === 'Ambulance' ? 'danger' : 'success'
    );
  };

  const updateServiceStatus = (id: string, status: SpecialServiceRequest['status']) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, status } : s)),
    }));
    notify(`Service marked ${status}.`, 'info');
  };

  const advanceFlightProgress = (id: string) => {
    setState((prev) => ({
      ...prev,
      trackedFlights: prev.trackedFlights.map((f) => {
        if (f.id !== id) return f;
        const next = f.progress >= 100 ? 8 : Math.min(100, f.progress + 12);
        return {
          ...f,
          progress: next,
          status: next === 100 ? 'Landed' : next < 20 ? 'Boarding' : 'In Flight',
          altitudeFt: next === 100 ? 0 : Math.min(39000, Math.round(next * 550 + 8000)),
          speedKts: next === 100 ? 0 : Math.min(510, Math.round(350 + next * 1.8)),
        };
      }),
    }));
  };

  const addTrackedFlight: AppContextValue['addTrackedFlight'] = (f) => {
    setState((prev) => ({
      ...prev,
      trackedFlights: [{ ...f, id: `flt-${Date.now()}` }, ...prev.trackedFlights],
    }));
    notify(`Tracking flight ${f.flightNumber}.`, 'success');
  };

  const addMissingData: AppContextValue['addMissingData'] = (d) => {
    const item: MissingDataEntry = {
      ...d,
      id: `DAT-${Date.now().toString().slice(-4)}`,
      createdAt: nowStamp(),
      createdBy: currentUser?.name || 'Staff',
    };
    setState((prev) => ({ ...prev, missingData: [item, ...prev.missingData] }));
    notify(`Essential record "${item.title}" saved to database.`, 'success');
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        shiftNumber,
        setShiftNumber,
        language,
        setLanguage,
        activeTab,
        setActiveTab,
        globalSearch,
        setGlobalSearch,
        isManager,
        toasts,
        notify,
        dismissToast,
        login,
        register,
        logout,
        updateCurrentShift,
        incrementDownloadCount,
        addTrip,
        updateTrip,
        completeTrip,
        assignTripStaff,
        addPostponementRequest,
        approvePostponement,
        rejectPostponement,
        addTask,
        toggleTaskComplete,
        sendTaskToSupervisor,
        sendMessage,
        createGroup,
        broadcastRapidAlert,
        updateColleague,
        deleteColleague,
        replaceColleague,
        addColleagueUpdateRequest,
        applyColleagueUpdateRequest,
        addVacationRequest,
        reviewVacation,
        addGreeting,
        addSpecialService,
        updateServiceStatus,
        advanceFlightProgress,
        addTrackedFlight,
        addMissingData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
