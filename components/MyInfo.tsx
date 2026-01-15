
import React, { useState } from 'react';
import { User } from '../types';
import { dataService } from '../services/dataService';

interface MyInfoProps {
  user: User;
  onUserUpdate: (user: User) => void;
}

const MyInfo: React.FC<MyInfoProps> = ({ user, onUserUpdate }) => {
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [profile, setProfile] = useState({ name: user.name, team: user.team, region: user.region });
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProfileChange = async () => {
    setIsProcessing(true);
    const updatedUser = { ...user, ...profile };
    await dataService.updateUserProfile(updatedUser);
    onUserUpdate(updatedUser);
    setMessage({ type: 'success', text: '프로필 정보가 저장되었습니다.' });
    setIsProcessing(false);
  };

  const handlePasswordChange = async () => {
    if (!passwords.current || passwords.new !== passwords.confirm) {
      setMessage({ type: 'error', text: '비밀번호를 확인해주세요.' });
      return;
    }
    setIsProcessing(true);
    await dataService.changePassword(user.userId, passwords.new);
    setMessage({ type: 'success', text: '비밀번호가 성공적으로 변경되었습니다.' });
    setPasswords({ current: '', new: '', confirm: '' });
    setIsProcessing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <header>
        <h2 className="text-2xl font-bold text-gray-900">내 정보 관리</h2>
        <p className="text-gray-500">본인의 계정 정보를 수정하고 보안 설정을 관리합니다.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Edit */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">👤 기본 정보 수정</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">이름</label>
                <input type="text" value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} className="w-full px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">사용자 ID</label>
                <div className="px-5 py-3 bg-gray-100 text-gray-500 rounded-2xl font-medium">{user.userId}</div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">소속 팀</label>
                <input type="text" value={profile.team} onChange={e => setProfile(p => ({...p, team: e.target.value}))} className="w-full px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">담당 지역</label>
                <input type="text" value={profile.region} onChange={e => setProfile(p => ({...p, region: e.target.value}))} className="w-full px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none" />
              </div>
            </div>
            <button onClick={handleProfileChange} disabled={isProcessing} className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">프로필 저장하기</button>
          </div>

          {/* Password Edit */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">🛡️ 비밀번호 변경</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input type="password" placeholder="현재 비밀번호" value={passwords.current} onChange={e => setPasswords(p => ({...p, current: e.target.value}))} className="w-full px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-sm" />
              <input type="password" placeholder="새 비밀번호" value={passwords.new} onChange={e => setPasswords(p => ({...p, new: e.target.value}))} className="w-full px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-sm" />
              <input type="password" placeholder="비밀번호 확인" value={passwords.confirm} onChange={e => setPasswords(p => ({...p, confirm: e.target.value}))} className="w-full px-5 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none text-sm" />
            </div>
            <button onClick={handlePasswordChange} disabled={isProcessing} className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all">비밀번호 변경 적용</button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-200">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-2xl mb-6 backdrop-blur-md">👤</div>
            <h4 className="text-xl font-bold mb-2">{user.name}</h4>
            <p className="text-blue-100 text-sm mb-6">{user.role} | {user.employeeCode || '관리자'}</p>
            {message && <div className={`p-4 rounded-xl text-xs font-bold animate-pulse ${message.type === 'success' ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'}`}>{message.text}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyInfo;
