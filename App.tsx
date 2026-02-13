import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  getDocs,
  where,
  limit,
  setDoc
} from "firebase/firestore";
import { 
  ShieldCheck, 
  Settings as SettingsIcon, 
  Calendar, 
  Briefcase, 
  Trash2, 
  AlertTriangle, 
  Download, 
  FileText, 
  Filter, 
  X, 
  PlusCircle, 
  History as HistoryIcon, 
  Printer,
  Moon,
  Sun,
  LayoutDashboard,
  Users,
  BarChart3,
  LogOut,
  ChevronRight,
  MessageSquare,
  Search,
  FileSpreadsheet,
  Mail,
  Key,
  School,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock3,
  XCircle,
  UserPlus,
  Save,
  UserCheck,
  UserMinus,
  Eye,
  Info,
  Phone,
  Building
} from 'lucide-react';
import { db, isFirebaseConfigured } from './firebase';
import { 
  Staff, 
  LeaveRequest, 
  UserRole, 
  AuthState, 
  LeaveStatus,
  SystemSettings
} from './types';
import { ICONS, DEPARTMENTS, INITIAL_LEAVE_BALANCE } from './constants';
import { getHRInsights } from './geminiService';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';

// --- UTILS ---
const hashPassword = async (password: string) => {
  const msgUint8 = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const calculateDays = (start: string, end: string) => {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  const diffTime = e.getTime() - s.getTime();
  if (diffTime < 0) return 0;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
};

const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(obj => Object.values(obj).map(val => `"${val}"`).join(','));
  const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows.join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- COMPONENTS ---

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const newVal = !isDark;
    setIsDark(newVal);
    document.documentElement.classList.toggle('dark', newVal);
    localStorage.setItem('theme', newVal ? 'dark' : 'light');
  };
  return (
    <button onClick={toggle} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all hover:scale-110 active:scale-95 shadow-sm border border-slate-200 dark:border-slate-700">
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
};

const Sidebar = ({ user, onLogout }: { user: Staff, onLogout: () => void }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="w-72 glass flex flex-col h-screen fixed left-0 top-0 z-50 print:hidden transition-all duration-300 border-r border-white/20">
      <div className="p-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-indigo-500/40 rotate-3 transition-transform hover:rotate-0">
            <School size={24} strokeWidth={3} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Machabeng</h1>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em] mt-1">International College</p>
          </div>
        </div>
      </div>
      
      <div className="px-6 mb-8">
        <div className="p-4 bg-white/40 dark:bg-slate-800/40 rounded-3xl flex items-center gap-3 border border-white/50 dark:border-slate-700/50 shadow-sm backdrop-blur-sm group cursor-default">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-lg group-hover:scale-110 transition-transform">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'} border-2 border-white dark:border-slate-900 rounded-full`}></div>
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-black text-slate-900 dark:text-white truncate">{user.name}</div>
            <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase truncate">{user.position}</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-5 space-y-1.5 overflow-y-auto">
        <Link to="/" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
          <LayoutDashboard size={20} className={isActive('/') ? 'text-white' : 'group-hover:scale-110 transition-transform'} /> 
          <span className="tracking-tight">Dashboard</span>
        </Link>
        
        {user.role === 'STAFF' && (
          <>
            <Link to="/apply" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/apply') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
              <PlusCircle size={20} className={isActive('/apply') ? 'text-white' : 'group-hover:rotate-90 transition-transform'} />
              <span className="tracking-tight">Apply Leave</span>
            </Link>
            <Link to="/history" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/history') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
              <HistoryIcon size={20} className={isActive('/history') ? 'text-white' : 'group-hover:-rotate-12 transition-transform'} />
              <span className="tracking-tight">My History</span>
            </Link>
          </>
        )}

        {user.role === 'HR_ADMIN' && (
          <>
            <div className="px-4 pt-4 pb-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Administration</div>
            <Link to="/pending" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/pending') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
              <Clock3 size={20} className={isActive('/pending') ? 'text-white' : 'group-hover:scale-110 transition-transform'} />
              <span className="tracking-tight">Approval Queue</span>
            </Link>
            <Link to="/staff" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/staff') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
              <Users size={20} className={isActive('/staff') ? 'text-white' : 'group-hover:scale-110 transition-transform'} />
              <span className="tracking-tight">Staff Directory</span>
            </Link>
            <Link to="/reports" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/reports') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
              <BarChart3 size={20} className={isActive('/reports') ? 'text-white' : 'group-hover:scale-110 transition-transform'} />
              <span className="tracking-tight">Reports & Analytics</span>
            </Link>
            <Link to="/settings" className={`flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all group ${isActive('/settings') ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30' : 'text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/60'}`}>
              <SettingsIcon size={20} className={isActive('/settings') ? 'text-white' : 'group-hover:rotate-45 transition-transform'} />
              <span className="tracking-tight">System Configuration</span>
            </Link>
          </>
        )}
      </nav>

      <div className="p-6 mt-auto">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 w-full p-4 rounded-2xl text-red-500 font-black text-xs uppercase tracking-widest hover:bg-red-50 dark:hover:bg-red-500/10 transition-all border border-transparent hover:border-red-200"
        >
          <LogOut size={18} /> Logout Portal
        </button>
      </div>
    </div>
  );
};

// --- STAFF DASHBOARD & PROFILE ---

const Dashboard = ({ user, requests }: { user: Staff, requests: LeaveRequest[] }) => {
  const userRequests = useMemo(() => requests.filter(r => r.staffId === user.id), [requests, user.id]);
  const pendingCount = useMemo(() => userRequests.filter(r => r.status === 'PENDING').length, [userRequests]);
  const approvedDays = useMemo(() => userRequests.filter(r => r.status === 'APPROVED').reduce((acc, r) => acc + r.daysCount, 0), [userRequests]);

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">Môre, {user.firstName}! 🇱🇸</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg mt-2">Personal Academic Resource Portfolio</p>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="flex items-center gap-3 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-500/20">
            <UserCheck size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Authenticated Account</span>
          </div>
        </div>
      </header>

      {/* Profile Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-[32px] bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-4xl shadow-2xl mb-6">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{user.name}</h3>
          <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1 uppercase tracking-widest">{user.position}</p>
          <div className="w-full mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 space-y-4 text-left">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400"><Mail size={16} /></div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400 truncate">{user.email}</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400"><Building size={16} /></div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">{user.department} Department</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400"><Calendar size={16} /></div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">Since {user.createdAt.split('T')[0]}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(user.leaveBalance).map(([key, value], idx) => (
            <div key={key} className="group relative bg-white dark:bg-slate-900 p-8 rounded-[42px] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-2xl hover:shadow-indigo-500/10 cursor-default overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5 -mr-4 -mt-4 transition-transform group-hover:scale-110"><Calendar size={120} /></div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${
                idx % 4 === 0 ? 'bg-indigo-50 text-indigo-600' :
                idx % 4 === 1 ? 'bg-purple-50 text-purple-600' :
                idx % 4 === 2 ? 'bg-emerald-50 text-emerald-600' :
                'bg-amber-50 text-amber-600'
              }`}>
                <Briefcase size={22} />
              </div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{key.replace('_', ' ')} ALLOTMENT</div>
              <div className="text-4xl font-black text-slate-900 dark:text-white flex items-baseline gap-2">
                  {value} 
                  <span className="text-sm font-bold text-slate-400">DAYS LEFT</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[48px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <Clock3 className="text-indigo-600" /> Recent Activity
            </h3>
            {pendingCount > 0 && <span className="bg-amber-100 text-amber-700 px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest animate-pulse">{pendingCount} Awaiting Review</span>}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {userRequests.slice(0, 5).map(req => (
              <div key={req.id} className="p-8 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-all">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400"><HistoryIcon size={20} /></div>
                  <div>
                    <div className="font-black text-slate-900 dark:text-white">{req.type} Leave</div>
                    <div className="text-xs text-slate-400 font-bold mt-1">{req.startDate} to {req.endDate}</div>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right hidden sm:block">
                    <div className="text-xl font-black text-slate-900 dark:text-white">{req.daysCount}</div>
                    <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Days</div>
                  </div>
                  <div className={`px-5 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-sm border ${
                    req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                    req.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-100' :
                    'bg-indigo-50 text-indigo-700 border-indigo-100'
                  }`}>
                    {req.status}
                  </div>
                </div>
              </div>
            ))}
            {userRequests.length === 0 && (
              <div className="p-24 text-center text-slate-400 uppercase tracking-widest font-black text-xs opacity-30">No Transactions on File</div>
            )}
          </div>
        </div>

        <div className="bg-indigo-600 rounded-[48px] p-12 text-white shadow-2xl flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:scale-125 transition-transform duration-700"><Sparkles size={160} /></div>
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-8"><Info size={24} /></div>
            <h4 className="text-3xl font-black leading-tight mb-6 tracking-tighter">Academic Sabbatical Planning</h4>
            <p className="text-indigo-100/80 leading-relaxed font-medium">
              Submit requests at least 14 days in advance to ensure curriculum coverage by substitute faculty.
            </p>
          </div>
          <Link to="/apply" className="mt-12 bg-white text-indigo-600 px-8 py-5 rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all hover:scale-105 active:scale-95">
            New Application <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
};

// --- LEAVE APPLICATION FORM ---

const LeaveForm = ({ user, requests, onApply }: { user: Staff, requests: LeaveRequest[], onApply: (data: Partial<LeaveRequest>) => void }) => {
  const [type, setType] = useState<string>(Object.keys(user.leaveBalance)[0] || 'ANNUAL');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');

  const days = useMemo(() => calculateDays(start, end), [start, end]);
  const balance = user.leaveBalance[type] || 0;
  
  // Validation Checks
  const isOverBalance = days > balance;
  const isOverlapping = useMemo(() => {
    if (!start || !end) return false;
    return requests.some(r => 
      r.staffId === user.id && 
      r.status !== 'REJECTED' && 
      ((start <= r.endDate) && (end >= r.startDate))
    );
  }, [requests, user.id, start, end]);

  const canSubmit = days > 0 && !isOverBalance && !isOverlapping && reason.length > 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onApply({ type, startDate: start, endDate: end, daysCount: days, reason });
    setStart(''); setEnd(''); setReason('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <header>
        <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">New Absence Claim 🛫</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-lg mt-2">Formal request for institutional time-off.</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white dark:bg-slate-900 p-12 rounded-[56px] shadow-sm border border-slate-200 dark:border-slate-800 space-y-10">
          <div className="grid grid-cols-1 gap-10">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block ml-1">Leave Classification</label>
              <select 
                value={type} 
                onChange={e => setType(e.target.value)}
                className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-[28px] text-base font-black outline-none transition-all dark:text-white uppercase tracking-widest"
              >
                {Object.keys(user.leaveBalance).map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block ml-1">Effective Date</label>
                <input type="date" value={start} onChange={e => setStart(e.target.value)} required className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-[28px] text-base font-black outline-none transition-all dark:text-white" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block ml-1">Expiration Date</label>
                <input type="date" value={end} onChange={e => setEnd(e.target.value)} required className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-[28px] text-base font-black outline-none transition-all dark:text-white" />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block ml-1">Justification / Reason</label>
              <textarea 
                value={reason} 
                onChange={e => setReason(e.target.value)}
                required
                rows={4}
                className="w-full p-8 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-[40px] text-base font-bold outline-none transition-all dark:text-white resize-none"
                placeholder="Detail the necessity of your absence..."
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-indigo-600 text-white py-6 rounded-[32px] font-black uppercase tracking-[0.3em] text-xs shadow-2xl shadow-indigo-500/40 hover:bg-indigo-700 hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-20 disabled:grayscale"
          >
            Transmit Claim to HR
          </button>
        </form>

        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 p-10 rounded-[56px] border border-slate-200 dark:border-slate-800 shadow-sm text-center">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Duration Calculation</div>
            <div className={`text-8xl font-black tracking-tighter ${isOverBalance || isOverlapping ? 'text-red-500' : 'text-indigo-600'}`}>
              {days}
            </div>
            <div className="text-[10px] font-black text-slate-400 uppercase mt-4 tracking-widest">Calculated Academic Days</div>
            
            <div className="mt-12 pt-12 border-t border-slate-100 dark:border-slate-800">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Portfolio Balance</div>
               <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{balance} <span className="text-xs text-slate-400 uppercase">Available</span></div>
            </div>
          </div>
          
          {isOverlapping && (
            <div className="bg-red-50 dark:bg-red-500/10 p-10 rounded-[48px] border border-red-200/50 dark:border-red-500/20 flex gap-4 animate-pulse">
               <AlertTriangle className="text-red-500 shrink-0" />
               <p className="text-xs font-bold text-red-900/80 dark:text-red-400/80 leading-relaxed uppercase tracking-tighter">
                  Error: Overlapping Leave Period Detected. You already have a request during these dates.
               </p>
            </div>
          )}

          <div className="bg-amber-50 dark:bg-amber-500/10 p-10 rounded-[48px] border border-amber-200/50 dark:border-amber-500/20 text-amber-700 flex gap-4">
            <ShieldCheck size={24} className="shrink-0" />
            <p className="text-xs font-bold leading-relaxed">
               Claims are reviewed by Department Heads before reaching HR. Approval depends on curriculum stability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- REPORTING VIEW (Localized to Maloti M) ---

const ReportingView = ({ requests, staff }: { requests: LeaveRequest[], staff: Staff[] }) => {
  const [filterMonth, setFilterMonth] = useState("");
  const [filterDept, setFilterDept] = useState("");
  
  const filteredRequests = useMemo(() => {
    return requests.filter(r => {
      const matchMonth = filterMonth ? r.startDate.startsWith(filterMonth) : true;
      const matchDept = filterDept ? r.staffDepartment === filterDept : true;
      return matchMonth && matchDept && r.status === 'APPROVED';
    });
  }, [requests, filterMonth, filterDept]);

  // Financial Liability Calculation (Dummy Daily Rate for School Project: M 500)
  const totalLiability = useMemo(() => filteredRequests.reduce((acc, r) => acc + (r.daysCount * 500), 0), [filteredRequests]);

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredRequests.forEach(r => {
      counts[r.type] = (counts[r.type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredRequests]);

  const COLORS = ['#6366f1', '#a855f7', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 print:bg-white print:p-0">
      <header className="flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">HR Intelligence Suite 📈</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg mt-2">Workforce analytics localized to Machabeng Standards.</p>
        </div>
        <div className="flex gap-4">
           <button onClick={() => window.print()} className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl">
             <Printer size={18} /> Generate PDF
           </button>
           <button onClick={() => exportToCSV(filteredRequests, 'machabeng_leave_report')} className="flex items-center gap-3 px-8 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
             <FileSpreadsheet size={18} /> Excel Export
           </button>
        </div>
      </header>

      {/* Summary Cards with Maloti (M) Currency */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="bg-indigo-600 p-10 rounded-[48px] text-white shadow-xl shadow-indigo-500/20">
            <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Faculty Absence Liability</div>
            <div className="text-6xl font-black tracking-tighter mb-2">M {totalLiability.toLocaleString()}</div>
            <div className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Total Estimated Value (Maloti)</div>
         </div>
         <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Total Approved Claims</div>
            <div className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-2">{filteredRequests.length}</div>
            <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Closed Transactions</div>
         </div>
         <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Total Staff Monitored</div>
            <div className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-2">{staff.length}</div>
            <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Active Academic Accounts</div>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 flex flex-wrap gap-8 print:hidden shadow-sm">
         <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-2">Temporal Filtering</label>
            <input type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none outline-none font-bold" />
         </div>
         <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-2">Departmental Isolation</label>
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none outline-none font-bold">
               <option value="">Consolidated College Report</option>
               {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <div className="bg-white dark:bg-slate-900 p-12 rounded-[56px] border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-10 flex items-center gap-3">
               <BarChart3 size={24} className="text-indigo-600" /> Absence Diversity
            </h3>
            <div className="h-[400px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie data={typeData} cx="50%" cy="50%" innerRadius={80} outerRadius={140} paddingAngle={5} dataKey="value">
                        {typeData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                     </Pie>
                     <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontWeight: 'bold' }} />
                     <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white dark:bg-slate-900 p-12 rounded-[56px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-10 flex items-center gap-3">
               <FileText size={24} className="text-indigo-600" /> Administrative Ledger
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4">
               {filteredRequests.map(r => (
                  <div key={r.id} className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-between border border-transparent hover:border-indigo-100 transition-all">
                     <div>
                        <div className="font-black text-slate-900 dark:text-white text-sm">{r.staffName}</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{r.staffDepartment} • {r.type}</div>
                     </div>
                     <div className="text-right">
                        <div className="text-lg font-black text-indigo-600">{r.daysCount}d</div>
                        <div className="text-[9px] text-slate-400 font-bold">{r.startDate}</div>
                     </div>
                  </div>
               ))}
               {filteredRequests.length === 0 && <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px] opacity-30">Archive Empty for Selection</div>}
            </div>
         </div>
      </div>
    </div>
  );
};

// --- STAFF DETAIL MODAL ---
const StaffDetailModal = ({ staff, requests, onClose, onUpdate }: { staff: Staff, requests: LeaveRequest[], onClose: () => void, onUpdate: (data: Partial<Staff>) => void }) => {
  const staffRequests = requests.filter(r => r.staffId === staff.id);
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[48px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg">
              {staff.firstName[0]}{staff.lastName[0]}
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{staff.name}</h3>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-[0.2em]">{staff.position}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl transition-all">
            <X size={24} className="text-slate-400" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Department</div>
              <div className="font-bold text-slate-900 dark:text-white">{staff.department}</div>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Employee ID</div>
              <div className="font-bold text-slate-900 dark:text-white">{staff.employeeId}</div>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Joined Date</div>
              <div className="font-bold text-slate-900 dark:text-white">{staff.createdAt.split('T')[0]}</div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <HistoryIcon size={20} className="text-indigo-600" /> Leave Transaction History
            </h4>
            <div className="space-y-3">
              {staffRequests.map(r => (
                <div key={r.id} className="p-5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="font-black text-slate-900 dark:text-white text-sm">{r.type} Leave</div>
                    <div className="text-[10px] text-slate-400 font-bold">{r.startDate} to {r.endDate}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-black text-slate-900 dark:text-white">{r.daysCount}d</div>
                      <div className={`text-[8px] font-black uppercase tracking-widest ${r.status === 'APPROVED' ? 'text-emerald-500' : r.status === 'REJECTED' ? 'text-red-500' : 'text-amber-500'}`}>
                        {r.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {staffRequests.length === 0 && <p className="text-center py-10 text-slate-400 font-bold uppercase tracking-widest text-[10px]">No leave history recorded.</p>}
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-4">
           <button 
             onClick={() => {
               if(confirm(`Toggle account status for ${staff.name}?`)) onUpdate({ isActive: !staff.isActive });
             }}
             className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${staff.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
           >
             {staff.isActive ? 'Deactivate Account' : 'Reactivate Account'}
           </button>
           <button onClick={onClose} className="px-8 py-3 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">Close Dossier</button>
        </div>
      </div>
    </div>
  );
};

// --- SYSTEM SETTINGS VIEW ---
const SystemSettingsView = ({ settings, onUpdate }: { settings: SystemSettings, onUpdate: (data: Partial<SystemSettings>) => void }) => {
  const [authCode, setAuthCode] = useState(settings?.hrAuthCode || "");
  const [limits, setLimits] = useState<Record<string, number>>(settings?.leaveLimits || INITIAL_LEAVE_BALANCE);

  const handleSave = () => {
    onUpdate({
      hrAuthCode: authCode,
      leaveLimits: limits,
      lastUpdated: new Date().toISOString()
    });
    alert("System configurations updated successfully.");
  };

  const updateLimit = (key: string, val: string) => {
    const num = parseInt(val) || 0;
    setLimits(prev => ({ ...prev, [key]: num }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700">
      <header>
        <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">System Configuration ⚙️</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-lg mt-2">Adjust institutional policies and security codes.</p>
      </header>

      <div className="bg-white dark:bg-slate-900 p-12 rounded-[56px] border border-slate-200 dark:border-slate-800 shadow-sm space-y-12">
        <section>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
            <ShieldCheck className="text-indigo-600" /> Security Authorization
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block ml-1">Staff Registration Code</label>
              <input 
                value={authCode} 
                onChange={e => setAuthCode(e.target.value)}
                className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-[28px] text-base font-black outline-none transition-all dark:text-white"
                placeholder="Enter new auth code..."
              />
              <p className="text-[10px] text-slate-400 mt-3 ml-1 font-bold">This code is required for all new faculty registrations.</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
            <Calendar className="text-indigo-600" /> Global Leave Allotments
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(limits).map(([key, value]) => (
              <div key={key}>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-1">{key.replace('_', ' ')}</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={value} 
                    onChange={e => updateLimit(key, e.target.value)}
                    className="w-full p-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-2xl text-base font-black outline-none transition-all dark:text-white pr-16"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase">Days</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Last Updated: {settings?.lastUpdated ? new Date(settings.lastUpdated).toLocaleString() : 'Never'}
          </div>
          <button 
            onClick={handleSave}
            className="px-12 py-5 bg-indigo-600 text-white rounded-[28px] font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
          >
            <Save size={18} /> Deploy Configurations
          </button>
        </div>
      </div>
    </div>
  );
};

// --- STAFF MANAGEMENT (Updated with full History View) ---

const StaffManagement = ({ staff, requests, onUpdate, onDelete }: { staff: Staff[], requests: LeaveRequest[], onUpdate: (id: string, up: Partial<Staff>) => void, onDelete: (id: string) => void }) => {
  const [search, setSearch] = useState("");
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const filtered = staff.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.department.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[56px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden p-12 animate-in fade-in duration-700">
      {selectedStaff && <StaffDetailModal staff={selectedStaff} requests={requests} onClose={() => setSelectedStaff(null)} onUpdate={data => onUpdate(selectedStaff.id, data)} />}
      
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Academic Roster 🇱🇸</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">Overseeing registered faculty and administrative profiles.</p>
        </div>
        <div className="relative group min-w-[320px]">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
          <input 
            placeholder="Search Faculty or Department..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-600 rounded-2xl outline-none font-bold dark:text-white transition-all shadow-sm"
          />
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
              <th className="pb-6 px-4">Faculty Member</th>
              <th className="pb-6 px-4">Department</th>
              <th className="pb-6 px-4">Account Status</th>
              <th className="pb-6 px-4">Remaining Leave</th>
              <th className="pb-6 px-4 text-right">Administrative Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/80 transition-all group cursor-pointer" onClick={() => setSelectedStaff(s)}>
                <td className="py-6 px-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 font-black text-sm group-hover:scale-110 transition-transform">
                      {s.firstName[0]}{s.lastName[0]}
                    </div>
                    <div>
                      <div className="font-black text-slate-900 dark:text-white">{s.name}</div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{s.position}</div>
                    </div>
                  </div>
                </td>
                <td className="py-6 px-4 font-bold text-slate-600 dark:text-slate-400 text-sm uppercase tracking-tight">{s.department}</td>
                <td className="py-6 px-4">
                  <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${s.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-6 px-4 font-black text-slate-900 dark:text-white">{(s.leaveBalance.ANNUAL || 0)} Days</td>
                <td className="py-6 px-4 text-right">
                  <div className="flex items-center justify-end gap-2" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setSelectedStaff(s)} className="p-3 text-slate-400 hover:text-indigo-600 bg-slate-50 dark:bg-slate-800 rounded-xl transition-all shadow-sm">
                      <Eye size={18} />
                    </button>
                    <button 
                      onClick={() => {
                        const newRole = s.role === 'STAFF' ? 'HR_ADMIN' : 'STAFF';
                        if (confirm(`Promote ${s.name} to HR Administrator?`)) onUpdate(s.id, { role: newRole });
                      }}
                      className="p-3 text-slate-400 hover:text-purple-600 bg-slate-50 dark:bg-slate-800 rounded-xl transition-all shadow-sm"
                    >
                      <ShieldCheck size={18} />
                    </button>
                    <button 
                      onClick={() => {
                        if (confirm(`Revoke all access for ${s.name}?`)) onDelete(s.id);
                      }}
                      className="p-3 text-slate-400 hover:text-red-600 bg-slate-50 dark:bg-slate-800 rounded-xl transition-all shadow-sm"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- APPROVAL QUEUE ---
const ApprovalQueue = ({ requests, onAction }: { requests: LeaveRequest[], onAction: (id: string, status: LeaveStatus) => void }) => {
  const pending = requests.filter(r => r.status === 'PENDING');

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[56px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden p-12 animate-in fade-in duration-700">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Claims Pipeline ⏳</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">Process and validate faculty absence requests.</p>
        </div>
        <div className="px-6 py-2 bg-amber-50 dark:bg-amber-500/10 rounded-2xl text-[10px] font-black uppercase text-amber-600 tracking-widest border border-amber-100 dark:border-amber-500/20">
          {pending.length} New Requests
        </div>
      </header>

      <div className="space-y-6">
        {pending.map(req => (
          <div key={req.id} className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[40px] border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-8 transition-all hover:shadow-xl group">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-600 shadow-sm font-black text-xl border border-slate-100 dark:border-slate-700">
                {req.staffName[0]}
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white">{req.staffName}</h4>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">{req.type}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{req.staffDepartment}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-8">
              <div className="text-center">
                <div className="text-2xl font-black text-slate-900 dark:text-white">{req.daysCount}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Requested</div>
              </div>
              <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-700 hidden md:block"></div>
              <div className="text-left max-w-[200px] truncate">
                <div className="text-sm font-bold text-slate-900 dark:text-white">{req.reason}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason</div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => onAction(req.id, 'APPROVED')}
                  className="p-5 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/30 hover:scale-110 active:scale-95 transition-all"
                >
                  <CheckCircle2 size={22} />
                </button>
                <button 
                  onClick={() => onAction(req.id, 'REJECTED')}
                  className="p-5 bg-red-500 text-white rounded-2xl shadow-lg shadow-red-500/30 hover:scale-110 active:scale-95 transition-all"
                >
                  <XCircle size={22} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {pending.length === 0 && <div className="p-32 text-center text-slate-300 font-black uppercase tracking-[0.5em] text-sm animate-pulse">Archive is Current 🎉</div>}
      </div>
    </div>
  );
};

// --- ADMIN DASHBOARD (With AI Insights) ---

const AdminDashboard = ({ staff, requests }: { staff: Staff[], requests: LeaveRequest[] }) => {
  const [insights, setInsights] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const stats = useMemo(() => ({
    total: staff.length,
    pending: requests.filter(r => r.status === 'PENDING').length,
    approved: requests.filter(r => r.status === 'APPROVED').length,
  }), [staff, requests]);

  const generateInsights = async () => {
    setIsGenerating(true);
    try {
      const text = await getHRInsights(requests, staff);
      setInsights(text);
    } catch (e) {
      setInsights("Institutional Intelligence engine currently offline.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">Command Center 🏛️</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg mt-2">High-level institutional workforce oversight.</p>
        </div>
        <button 
          onClick={generateInsights}
          disabled={isGenerating}
          className="flex items-center gap-3 px-8 py-5 bg-slate-950 text-white dark:bg-white dark:text-slate-950 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl disabled:opacity-50 group"
        >
          <Sparkles size={18} className={isGenerating ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'} /> 
          {isGenerating ? 'Analyzing Workforce...' : 'AI Strategic Insight'}
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-2xl">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Faculty Strength</div>
          <div className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-2">{stats.total}</div>
          <div className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Active Academic Accounts</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-2xl">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Pipeline Load</div>
          <div className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-2">{stats.pending}</div>
          <div className="text-xs font-bold text-amber-600 uppercase tracking-widest">Claims Pending Verification</div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-2xl">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Approved Archive</div>
          <div className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-2">{stats.approved}</div>
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Successfully Closed Cases</div>
        </div>
      </div>

      {insights && (
        <div className="bg-indigo-600 p-12 rounded-[56px] text-white shadow-2xl relative overflow-hidden group animate-in slide-in-from-top-4 duration-500">
          <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:scale-110 transition-transform"><Sparkles size={180} /></div>
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3 relative z-10"><MessageSquare size={24} /> Strategic Analysis Report</h3>
          <div className="max-w-4xl relative z-10 text-indigo-50 font-medium text-lg leading-relaxed whitespace-pre-line">
            {insights}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-[56px] border border-slate-200 dark:border-slate-800 p-12 shadow-sm">
        {/* Fixed Clock icon to Clock3 */}
        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-10 flex items-center gap-3"><Clock3 size={24} className="text-indigo-600" /> Recent Institutional Activity</h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {requests.slice(0, 5).map(r => (
            <div key={r.id} className="py-8 flex items-center justify-between hover:bg-slate-50/30 transition-all">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-indigo-600 font-black shadow-sm">{r.staffName[0]}</div>
                <div>
                  <div className="font-black text-slate-900 dark:text-white text-lg">{r.staffName}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{r.staffDepartment} • {r.type}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{r.daysCount} <span className="text-xs text-slate-400 uppercase">Days</span></div>
                <div className={`text-[9px] font-black uppercase tracking-[0.2em] mt-2 ${r.status === 'APPROVED' ? 'text-emerald-500' : 'text-amber-500'}`}>{r.status}</div>
              </div>
            </div>
          ))}
          {requests.length === 0 && <p className="text-slate-300 font-black text-center py-20 uppercase tracking-[0.4em] text-xs">No activity recorded</p>}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [staff, setStaff] = useState<Staff[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubStaff = onSnapshot(query(collection(db, "staff")), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Staff));
      setStaff(data);
      if (auth.user) {
        const up = data.find(s => s.id === auth.user?.id);
        if (up) {
           if (!up.isActive) {
              setAuth({ user: null, isAuthenticated: false });
              alert("Your institutional access has been restricted. Contact HR.");
           } else {
              setAuth(prev => ({ ...prev, user: up }));
           }
        }
      }
      setLoading(false);
    });

    const unsubReq = onSnapshot(query(collection(db, "requests"), orderBy("appliedDate", "desc")), (snap) => {
      setRequests(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaveRequest)));
    });

    const unsubSettings = onSnapshot(doc(db, "settings", "global"), (snap) => {
      if (snap.exists()) setSettings(snap.data() as SystemSettings);
      else setDoc(doc(db, "settings", "global"), { hrAuthCode: "MCH_2025", leaveLimits: INITIAL_LEAVE_BALANCE });
    });

    return () => { unsubStaff(); unsubReq(); unsubSettings(); };
  }, [auth.user?.id]);

  const handleAction = async (id: string, status: LeaveStatus) => {
    const request = requests.find(r => r.id === id);
    if (!request) return;
    const comment = prompt("Administrative Feedback / Reasoning:");
    
    try {
      await updateDoc(doc(db, "requests", id), { 
        status, 
        hrComment: comment || "", 
        actionBy: auth.user!.name, 
        actionAt: new Date().toISOString() 
      });
      if (status === 'APPROVED') {
        const s = staff.find(st => st.id === request.staffId);
        if (s) {
          await updateDoc(doc(db, "staff", s.id), { 
            [`leaveBalance.${request.type}`]: Math.max(0, (s.leaveBalance[request.type] || 0) - request.daysCount) 
          });
        }
      }
    } catch (e) { console.error(e); }
  };

  const handleApplyLeave = async (data: Partial<LeaveRequest>) => {
    if (!auth.user) return;
    try {
      await addDoc(collection(db, "requests"), {
        staffId: auth.user.id,
        staffName: auth.user.name,
        staffDepartment: auth.user.department,
        type: data.type,
        startDate: data.startDate,
        endDate: data.endDate,
        daysCount: data.daysCount,
        reason: data.reason,
        status: 'PENDING',
        appliedDate: new Date().toISOString().split('T')[0]
      });
      alert("Leave request formally transmitted to Departmental Authority.");
    } catch (e) { alert("Submission failed. Network instability."); }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-12 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_#1e1b4b_0%,_#020617_100%)] opacity-50"></div>
      <div className="flex flex-col items-center gap-12 relative z-10">
        <div className="w-24 h-24 bg-indigo-600 rounded-[32px] shadow-[0_0_80px_rgba(79,70,229,0.3)] flex items-center justify-center text-white font-black text-5xl animate-bounce">M</div>
        <div className="flex flex-col items-center gap-3">
            <div className="text-white font-black uppercase tracking-[0.5em] text-[10px] opacity-40">Syncing College Records</div>
            <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 w-1/3 animate-[loading_1.5s_infinite_linear]"></div>
            </div>
        </div>
      </div>
      <style>{`
        @keyframes loading { from { transform: translateX(-100%); } to { transform: translateX(300%); } }
      `}</style>
    </div>
  );

  if (!auth.isAuthenticated) return <AuthView onLogin={u => setAuth({ user: u, isAuthenticated: true })} systemSettings={settings} />;

  return (
    <HashRouter>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <Sidebar user={auth.user!} onLogout={() => setAuth({ user: null, isAuthenticated: false })} />
        <main className="flex-1 ml-72 p-14 overflow-y-auto min-h-screen">
          <Routes>
            <Route path="/" element={auth.user!.role === 'HR_ADMIN' ? <AdminDashboard staff={staff} requests={requests} /> : <Dashboard user={auth.user!} requests={requests} />} />
            <Route path="/apply" element={<LeaveForm user={auth.user!} requests={requests} onApply={handleApplyLeave} />} />
            <Route path="/history" element={
              <div className="bg-white dark:bg-slate-900 rounded-[56px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden p-12 animate-in fade-in relative">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none"><HistoryIcon size={180} /></div>
                <header className="mb-12 flex items-center justify-between">
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Academic Portfolio Archive 🇱🇸</h2>
                  <div className="px-6 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl text-[10px] font-black uppercase text-indigo-600 tracking-widest border border-indigo-100 dark:border-indigo-500/20 shadow-sm">Official Faculty Record</div>
                </header>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                    <thead>
                        <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
                        <th className="pb-6 px-4">Classification</th>
                        <th className="pb-6 px-4">Period</th>
                        <th className="pb-6 px-4 text-center">Duration</th>
                        <th className="pb-6 px-4 text-right">Verification Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {requests.filter(r=>r.staffId===auth.user!.id).map(r=>(
                            <tr key={r.id} className="hover:bg-slate-50/50 transition-all group">
                            <td className="py-8 px-4 font-black text-slate-900 dark:text-white text-lg tracking-tight">{r.type}</td>
                            <td className="py-8 px-4 font-semibold text-slate-500 text-sm">{r.startDate} to {r.endDate}</td>
                            <td className="py-8 px-4 text-center font-black text-xl text-slate-900 dark:text-white">{r.daysCount}d</td>
                            <td className="py-8 px-4 text-right">
                                <span className={`px-5 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-sm ${
                                r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' :
                                r.status === 'REJECTED' ? 'bg-red-50 text-red-700' :
                                'bg-indigo-50 text-indigo-700'
                                }`}>{r.status}</span>
                            </td>
                            </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
              </div>
            } />
            <Route path="/staff" element={<StaffManagement staff={staff} requests={requests} onUpdate={(id, up)=>updateDoc(doc(db,"staff",id),up)} onDelete={id=>deleteDoc(doc(db,"staff",id))} />} />
            <Route path="/pending" element={<ApprovalQueue requests={requests} onAction={handleAction} />} />
            <Route path="/reports" element={<ReportingView requests={requests} staff={staff} />} />
            <Route path="/settings" element={<SystemSettingsView settings={settings!} onUpdate={data => updateDoc(doc(db, "settings", "global"), data)} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

// --- AUTH VIEW ---

const AuthView = ({ onLogin, systemSettings }: any) => {
  const [isReg, setIsReg] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [hCode, setHCode] = useState('');
  const [fName, setFName] = useState('');
  const [lName, setLName] = useState('');
  const [eid, setEid] = useState('');
  const [dept, setDept] = useState(DEPARTMENTS[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isReg) {
        if (hCode !== systemSettings?.hrAuthCode) {
           alert("Invalid Institutional Authorization Code.");
           setLoading(false);
           return;
        }
        const hash = await hashPassword(pass);
        const user = {
          firstName: fName, lastName: lName, name: `${fName} ${lName}`,
          email: email.toLowerCase(), employeeId: eid, department: dept,
          passwordHash: hash, role: 'STAFF', isActive: true, createdAt: new Date().toISOString(),
          leaveBalance: systemSettings?.leaveLimits || INITIAL_LEAVE_BALANCE,
          position: 'Academic Faculty'
        };
        const docRef = await addDoc(collection(db, "staff"), user);
        onLogin({ id: docRef.id, ...user });
      } else {
        const q = query(collection(db, "staff"), where("email", "==", email.toLowerCase()), limit(1));
        const s = await getDocs(q);
        if (!s.empty) {
          const u = s.docs[0].data() as Staff;
          if (!u.isActive) {
             alert("Account deactivated. Contact college administration.");
             setLoading(false);
             return;
          }
          const h = await hashPassword(pass);
          if (u.passwordHash === h) onLogin({ id: s.docs[0].id, ...u });
          else alert("Authentication failed. Invalid academic credentials.");
        } else alert("Faculty account not found in registry.");
      }
    } catch (err) { alert("Network connectivity error."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-10 overflow-hidden relative font-sans">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/30 blur-[150px] rounded-full animate-pulse-slow"></div>
      <div className="glass w-full max-w-xl rounded-[64px] p-16 shadow-[0_0_100px_rgba(0,0,0,0.4)] relative z-10 animate-in zoom-in-95 duration-700">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-indigo-600 rounded-[32px] shadow-2xl shadow-indigo-500/40 mx-auto flex items-center justify-center text-white mb-8">
            <School size={44} strokeWidth={2.5} />
          </div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Machabeng College</h2>
          <p className="text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-[0.4em] text-[10px] mt-3">Personnel Resource Gateway</p>
        </div>

        <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-3xl mb-10 backdrop-blur-md">
           <button onClick={()=>setIsReg(false)} className={`flex-1 py-4 rounded-[22px] text-xs font-black uppercase tracking-widest transition-all duration-300 ${!isReg ? 'bg-white dark:bg-slate-700 shadow-xl text-indigo-600 dark:text-white scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}>Sign In</button>
           <button onClick={()=>setIsReg(true)} className={`flex-1 py-4 rounded-[22px] text-xs font-black uppercase tracking-widest transition-all duration-300 ${isReg ? 'bg-white dark:bg-slate-700 shadow-xl text-indigo-600 dark:text-white scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}>New Staff</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           {isReg && (
             <div className="grid grid-cols-2 gap-5 animate-in slide-in-from-top-4 duration-500 mb-2">
               <div className="col-span-1">
                 <input placeholder="First Name" value={fName} onChange={e=>setFName(e.target.value)} required className="w-full p-5 bg-white/50 dark:bg-slate-800/50 rounded-3xl outline-none font-bold dark:text-white border border-transparent focus:border-indigo-500/30 transition-all" />
               </div>
               <div className="col-span-1">
                 <input placeholder="Last Name" value={lName} onChange={e=>setLName(e.target.value)} required className="w-full p-5 bg-white/50 dark:bg-slate-800/50 rounded-3xl outline-none font-bold dark:text-white border border-transparent focus:border-indigo-500/30 transition-all" />
               </div>
               <div className="col-span-2">
                 <input placeholder="Faculty ID (MCH-XXX)" value={eid} onChange={e=>setEid(e.target.value)} required className="w-full p-5 bg-white/50 dark:bg-slate-800/50 rounded-3xl outline-none font-bold dark:text-white border border-transparent focus:border-indigo-500/30 transition-all" />
               </div>
               <div className="col-span-2">
                 <input type="password" placeholder="Admin Access Code" value={hCode} onChange={e=>setHCode(e.target.value)} required className="w-full p-5 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-3xl outline-none border border-indigo-500/30 font-bold dark:text-white transition-all" />
               </div>
               <div className="col-span-2">
                 <select value={dept} onChange={e=>setDept(e.target.value)} className="w-full p-5 bg-white/50 dark:bg-slate-800/50 rounded-3xl outline-none font-black uppercase text-[10px] tracking-widest dark:text-white cursor-pointer">
                   {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
                 </select>
               </div>
             </div>
           )}
           <div className="relative group">
             <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                <Mail size={20} />
             </div>
             <input type="email" placeholder="Campus Email Address" value={email} onChange={e=>setEmail(e.target.value)} required className="w-full p-6 pl-16 bg-white/50 dark:bg-slate-800/50 rounded-[32px] outline-none focus:ring-4 focus:ring-indigo-500/15 font-bold dark:text-white border border-transparent focus:border-indigo-500/30 transition-all" />
           </div>
           <div className="relative group">
             <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                <Key size={20} />
             </div>
             <input type="password" placeholder="Access Password" value={pass} onChange={e=>setPass(e.target.value)} required className="w-full p-6 pl-16 bg-white/50 dark:bg-slate-800/50 rounded-[32px] outline-none focus:ring-4 focus:ring-indigo-500/15 font-bold dark:text-white border border-transparent focus:border-indigo-500/30 transition-all" />
           </div>
           <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-6 rounded-[32px] font-black uppercase tracking-[0.3em] text-xs shadow-2xl shadow-indigo-500/40 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 mt-6">
             {loading ? 'Verifying Identity...' : isReg ? 'Create Account' : 'Authenticate Access'}
           </button>
        </form>
      </div>
    </div>
  );
};

export default App;