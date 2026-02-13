
import React from 'react';
import { 
  LayoutDashboard, 
  History, 
  Users, 
  BarChart3, 
  LogOut, 
  CheckCircle, 
  Clock, 
  XCircle,
  PlusCircle,
  Calendar,
  Briefcase,
  User,
  Settings,
  Download
} from 'lucide-react';

export const DEPARTMENTS = [
  "Mathematics", "Sciences", "English", "Humanities", "Arts", "Physical Education", "Administration", "IT Support", "Finance", "HR"
];

export const LEAVE_TYPES = [
  { value: 'ANNUAL', label: 'Annual Leave', limit: 20, color: 'text-blue-600', bg: 'bg-blue-50' },
  { value: 'SICK', label: 'Sick Leave', limit: 10, color: 'text-red-600', bg: 'bg-red-50' },
  { value: 'MATERNITY', label: 'Maternity Leave', limit: 90, color: 'text-purple-600', bg: 'bg-purple-50' },
  { value: 'PATERNITY', label: 'Paternity Leave', limit: 10, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { value: 'STUDY', label: 'Study Leave', limit: 15, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { value: 'COMPASSIONATE', label: 'Compassionate Leave', limit: 5, color: 'text-orange-600', bg: 'bg-orange-50' },
];

export const INITIAL_LEAVE_BALANCE = {
  ANNUAL: 20,
  SICK: 10,
  MATERNITY: 90,
  PATERNITY: 10,
  STUDY: 15,
  COMPASSIONATE: 5,
};

export const ICONS = {
  Dashboard: <LayoutDashboard size={20} />,
  Apply: <PlusCircle size={20} />,
  History: <History size={20} />,
  Staff: <Users size={20} />,
  Reports: <BarChart3 size={20} />,
  Logout: <LogOut size={20} />,
  Profile: <User size={20} />,
  Settings: <Settings size={20} />,
  Approve: <CheckCircle size={16} />,
  Pending: <Clock size={16} />,
  Reject: <XCircle size={16} />,
  Calendar: <Calendar size={16} />,
  Briefcase: <Briefcase size={16} />,
  Download: <Download size={18} />
};
