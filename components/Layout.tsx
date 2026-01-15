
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
          <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="bg-blue-600 p-1.5 rounded-lg">⚙️</span>
            PartsOrder
          </h1>
        </div>
        
        <nav className="flex-1 mt-4 px-4 space-y-1">
          <NavItem active={activeTab === 'dashboard'} onClick={() => onTabChange('dashboard')} icon="📊" label="대시보드" />
          
          {isAdmin ? (
            <>
              <NavItem active={activeTab === 'requests'} onClick={() => onTabChange('requests')} icon="📋" label="전체 신청 목록" />
              <NavItem active={activeTab === 'statistics'} onClick={() => onTabChange('statistics')} icon="📈" label="통계 및 리포트" />
              <NavItem active={activeTab === 'settings'} onClick={() => onTabChange('settings')} icon="🔗" label="클라우드 설정" />
            </>
          ) : (
            <>
              <NavItem active={activeTab === 'new-request'} onClick={() => onTabChange('new-request')} icon="➕" label="새 신청하기" />
              <NavItem active={activeTab === 'requests'} onClick={() => onTabChange('requests')} icon="📨" label="내 신청 목록" />
            </>
          )}
          
          <NavItem active={activeTab === 'my-info'} onClick={() => onTabChange('my-info')} icon="👤" label="내 정보" />
        </nav>

        <div className="p-4 bg-slate-800/50 m-4 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-[10px] font-bold uppercase text-slate-400">
              {isOnline ? 'Cloud Sync Online' : 'Local Mode'}
            </span>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-blue-400">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.role}</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-colors">
            로그아웃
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
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <span>{icon}</span>{label}
  </button>
);

export default Layout;
