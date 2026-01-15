
import React from 'react';
import { User, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isOnline?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, activeTab, onTabChange, isOnline }) => {
  if (!user) return <>{children}</>;

  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100 font-['Noto_Sans_KR']">
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-black flex items-center gap-2">
            <span className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-900/50 text-white">⚙️</span>
            <span>PartsOrder</span>
          </h1>
        </div>
        
        <nav className="flex-1 mt-2 px-4 space-y-1">
          <NavItem active={activeTab === 'dashboard'} onClick={() => onTabChange('dashboard')} icon="📊" label="대시보드" />
          
          {isAdmin ? (
            <>
              <div className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Admin Control</div>
              <NavItem active={activeTab === 'requests'} onClick={() => onTabChange('requests')} icon="📋" label="전체 신청 목록" />
              <NavItem active={activeTab === 'statistics'} onClick={() => onTabChange('statistics')} icon="📈" label="통계 및 리포트" />
              <NavItem active={activeTab === 'settings'} onClick={() => onTabChange('settings')} icon="🔗" label="클라우드 설정" />
            </>
          ) : (
            <>
              <div className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">User Menu</div>
              <NavItem active={activeTab === 'new-request'} onClick={() => onTabChange('new-request')} icon="➕" label="새 신청하기" />
              <NavItem active={activeTab === 'requests'} onClick={() => onTabChange('requests')} icon="📨" label="내 신청 목록" />
            </>
          )}
          
          <NavItem active={activeTab === 'my-info'} onClick={() => onTabChange('my-info')} icon="👤" label="내 정보" />
        </nav>

        <div className="p-4 bg-slate-800/40 m-4 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase text-slate-500 tracking-tighter">System Health</span>
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-red-500 shadow-sm shadow-red-500/50 animate-pulse'}`}></div>
          </div>
          <p className="text-[11px] text-slate-300 font-medium truncate">
            {isOnline ? 'Cloud DB Connected' : 'Local Storage Mode'}
          </p>
          <button 
            onClick={() => onTabChange('settings')}
            className="mt-2 w-full text-[10px] py-1.5 bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors font-bold text-slate-400"
          >
            Manage Connection
          </button>
        </div>

        <div className="mt-auto p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-2 bg-white/5 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-black text-white text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate leading-tight">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user.role}</p>
            </div>
          </div>
          <button onClick={onLogout} className="mt-3 w-full py-2.5 text-slate-400 hover:text-white text-xs font-bold transition-all border border-slate-800 hover:border-slate-700 rounded-xl">
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
      active ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <span className="text-lg">{icon}</span>
    <span className="tracking-tight">{label}</span>
  </button>
);

export default Layout;
