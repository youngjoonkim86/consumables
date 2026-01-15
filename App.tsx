
import React, { useState, useEffect } from 'react';
import { User, PartRequest, RequestStatus, UserRole } from './types';
import { mockDb } from './services/mockDb'; 
import { dataService } from './services/dataService';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import NewRequestForm from './components/NewRequestForm';
import RequestList from './components/RequestList';
import ConnectionSettings from './components/ConnectionSettings';
import RequestDetail from './components/RequestDetail';
import AdminStatistics from './components/AdminStatistics';
import MyInfo from './components/MyInfo';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<PartRequest[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedRequest, setSelectedRequest] = useState<PartRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ userId: '', password: '' });
  const [isOnline, setIsOnline] = useState(false);

  const loadData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const data = await dataService.getRequests();
      setRequests(data);
      setIsOnline(!!dataService.getWebhookUrl() && data.length > 0);
    } catch (error) {
      console.error("Data load failed:", error);
      setIsOnline(false);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    const currentUser = mockDb.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadData();
    }
  }, []);

  useEffect(() => {
    if (user && (activeTab === 'requests' || activeTab === 'dashboard' || activeTab === 'statistics')) {
      loadData(false);
    }
  }, [activeTab]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const role = loginForm.userId.toLowerCase().includes('admin') ? UserRole.ADMIN : UserRole.REQUESTER;
    const newUser = mockDb.login(loginForm.userId, role);
    // V6 업데이트: 입력한 비밀번호도 로컬 세션에 임시 저장 (인증용)
    newUser.password = loginForm.password;
    setUser(newUser);
    loadData();
  };

  const handleLogout = () => {
    mockDb.logout();
    setUser(null);
    setActiveTab('dashboard');
    setSelectedRequest(null);
  };

  const handleNewRequest = async (data: any) => {
    setLoading(true);
    await dataService.addRequest(data, user!);
    await loadData(false);
    setActiveTab('requests');
    setLoading(false);
  };

  const handleUpdateRequestStatus = async (requestNo: string, status: RequestStatus, remarks?: string, extraData?: any) => {
    setLoading(true);
    await dataService.updateStatus(requestNo, status, user!, remarks, extraData);
    await loadData(false);
    if (selectedRequest) {
      const updated = (await dataService.getRequests()).find(r => r.requestNo === requestNo);
      if (updated) setSelectedRequest(updated);
    }
    setLoading(false);
  };

  const handleSelectRequest = (req: PartRequest) => {
    setSelectedRequest(req);
    setActiveTab('detail');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user!} requests={requests} onSelectRequest={handleSelectRequest} onTabChange={setActiveTab} />;
      case 'new-request':
        return <NewRequestForm user={user!} onSubmit={handleNewRequest} />;
      case 'requests':
        return <RequestList user={user!} requests={requests} onSelectRequest={handleSelectRequest} onUpdateRequest={handleUpdateRequestStatus} />;
      case 'statistics':
        return <AdminStatistics requests={requests} />;
      case 'my-info':
        return <MyInfo user={user!} onUserUpdate={setUser} />;
      case 'settings':
        return <ConnectionSettings initialUrl={dataService.getWebhookUrl()} onSave={(url) => { dataService.setWebhookUrl(url); loadData(); setActiveTab('dashboard'); }} />;
      case 'detail':
        return selectedRequest ? <RequestDetail user={user!} request={selectedRequest} onUpdate={handleUpdateRequestStatus} onBack={() => { setActiveTab('requests'); setSelectedRequest(null); }} /> : null;
      default:
        return <Dashboard user={user!} requests={requests} onSelectRequest={handleSelectRequest} onTabChange={setActiveTab} />;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-['Noto_Sans_KR']">
        <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-center relative">
            <h1 className="text-3xl font-black text-white mb-2">Smart Parts</h1>
            <p className="text-blue-100 text-sm font-medium">Enterprise Solution v6.0</p>
          </div>
          <div className="p-10 space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Access ID</label>
                <input type="text" required className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none transition-all font-medium" placeholder="ID (admin 등)" value={loginForm.userId} onChange={e => setLoginForm(p => ({ ...p, userId: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
                <input type="password" required className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none transition-all font-medium" placeholder="••••••••" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
              </div>
              <button type="submit" className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-slate-800 transition-all">접속하기</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout user={user} onLogout={handleLogout} activeTab={activeTab} onTabChange={setActiveTab} isOnline={isOnline}>
      {loading && <div className="fixed top-0 left-0 w-full h-1 bg-blue-600 animate-pulse z-[100]"></div>}
      <div className="animate-in fade-in duration-500">{renderContent()}</div>
    </Layout>
  );
};

export default App;
