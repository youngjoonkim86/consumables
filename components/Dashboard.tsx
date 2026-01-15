
import React from 'react';
import { PartRequest, RequestStatus, User, UserRole } from '../types';

interface DashboardProps {
  user: User;
  requests: PartRequest[];
  onSelectRequest: (req: PartRequest) => void;
  onTabChange: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, requests, onSelectRequest, onTabChange }) => {
  const isAdmin = user.role === UserRole.ADMIN;
  const filteredRequests = isAdmin ? requests : requests.filter(r => r.requesterId === user.userId);

  const stats = {
    requested: filteredRequests.filter(r => r.status === RequestStatus.REQUESTED).length,
    inProgress: filteredRequests.filter(r => [RequestStatus.ACCEPTED, RequestStatus.ORDERING].includes(r.status)).length,
    completed: filteredRequests.filter(r => r.status === RequestStatus.FINISHED).length,
    delayed: filteredRequests.filter(r => r.status === RequestStatus.DELAYED).length,
    total: filteredRequests.length,
  };

  const urgentRequests = requests.filter(r => {
    if (r.status !== RequestStatus.REQUESTED) return false;
    const diff = (new Date().getTime() - new Date(r.requestDate).getTime()) / (1000 * 3600 * 24);
    return diff >= 1;
  });

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{isAdmin ? '관리자 대시보드' : '사용자 대시보드'}</h2>
          <p className="text-gray-500">{user.name}님, 반갑습니다.</p>
        </div>
        <div className="flex gap-2">
          {!isAdmin && (
            <button onClick={() => onTabChange('new-request')} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200">
              ➕ 새 신청하기
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="총 신청" value={stats.total} icon="📋" color="blue" />
        <StatCard label="접수 대기" value={stats.requested} icon="⏳" color="amber" />
        <StatCard label="발주 진행" value={stats.inProgress} icon="📦" color="indigo" />
        <StatCard label="처리 지연" value={stats.delayed} icon="⚠️" color="red" />
        <StatCard label="최종 완료" value={stats.completed} icon="✅" color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {isAdmin && (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-100">
            <h3 className="text-lg font-bold text-red-700 flex items-center gap-2 mb-4">🚨 긴급 처리 필요</h3>
            <div className="space-y-3">
              {urgentRequests.slice(0, 5).map(req => (
                <div key={req.requestNo} onClick={() => onSelectRequest(req)} className="bg-red-50/50 p-4 rounded-2xl border border-red-100 flex items-center justify-between cursor-pointer hover:bg-red-50 transition-colors">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{req.itemName}</p>
                    <p className="text-xs text-gray-500">{req.requestNo} | {req.requesterName}</p>
                  </div>
                  <span className="text-xs font-bold text-red-600">접수 대기중</span>
                </div>
              ))}
              {urgentRequests.length === 0 && <p className="text-center text-gray-400 py-10">현재 긴급 건이 없습니다.</p>}
            </div>
          </div>
        )}

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4">최근 활동 내역</h3>
          <div className="space-y-3">
            {filteredRequests.slice(-5).reverse().map(req => (
              <div key={req.requestNo} onClick={() => onSelectRequest(req)} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl cursor-pointer transition-all border border-transparent hover:border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-xl">⚙️</div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{req.itemName}</p>
                    <p className="text-xs text-gray-500">{req.requestNo} • {new Date(req.requestDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${getStatusStyles(req.status)}`}>{req.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: any) => (
  <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm mb-3 ${color === 'blue' ? 'bg-blue-600 text-white' : color === 'amber' ? 'bg-amber-500 text-white' : color === 'indigo' ? 'bg-indigo-600 text-white' : color === 'red' ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white'}`}>
      {icon}
    </div>
    <p className="text-xs text-gray-400 font-medium mb-1">{label}</p>
    <p className="text-xl font-bold text-gray-900">{value}</p>
  </div>
);

const getStatusStyles = (status: RequestStatus) => {
  switch (status) {
    case RequestStatus.REQUESTED: return 'bg-blue-100 text-blue-700';
    case RequestStatus.FINISHED: return 'bg-emerald-100 text-emerald-700';
    case RequestStatus.DELAYED: return 'bg-red-100 text-red-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

export default Dashboard;
