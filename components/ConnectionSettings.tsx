
import React, { useState } from 'react';
import { dataService } from '../services/dataService';

interface ConnectionSettingsProps {
  initialUrl: string;
  onSave: (url: string) => void;
}

const ConnectionSettings: React.FC<ConnectionSettingsProps> = ({ initialUrl, onSave }) => {
  const [url, setUrl] = useState(initialUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{success: boolean, message: string} | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleTest = async () => {
    if (!url) return;
    setTesting(true);
    setTestResult(null);
    const result = await dataService.testConnection(url);
    setTestResult(result);
    setTesting(false);
  };

  const commands = {
    install: "npm install",
    dev: "npm run dev",
    tunnel: "npx cloudflared tunnel --url http://localhost:5173"
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 animate-in fade-in zoom-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] shadow-sm border border-blue-50">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-2xl shadow-xl shadow-blue-100 text-white">📡</div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">클라우드 배포 및 연결 허브</h2>
            <p className="text-gray-500">외부 접속 주소를 생성하고 데이터베이스(GAS)를 연결합니다.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
          <span className="text-sm font-bold text-blue-700">시스템 버전: V8.2 Stable</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Step 1: External Deployment Guide */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="bg-slate-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
            외부 접속 주소 만들기 (Cloudflare)
          </h3>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              컴퓨터의 <strong>터미널</strong>을 열고 아래 명령어를 순서대로 입력하세요. <br/>
              <span className="text-xs text-gray-400">* 터미널은 VS Code 하단 또는 윈도우 CMD/PowerShell에서 열 수 있습니다.</span>
            </p>

            <div className="space-y-3">
              <CommandBox 
                label="1단계: 패키지 설치" 
                command={commands.install} 
                isCopied={copiedCode === 'install'} 
                onCopy={() => copyToClipboard(commands.install, 'install')} 
              />
              <CommandBox 
                label="2단계: 로컬 서버 실행" 
                command={commands.dev} 
                isCopied={copiedCode === 'dev'} 
                onCopy={() => copyToClipboard(commands.dev, 'dev')} 
              />
              <CommandBox 
                label="3단계: 외부 터널 생성" 
                command={commands.tunnel} 
                isCopied={copiedCode === 'tunnel'} 
                onCopy={() => copyToClipboard(commands.tunnel, 'tunnel')} 
                highlight
              />
            </div>

            <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
              <p className="text-xs text-amber-800 font-medium leading-relaxed">
                ⚠️ <strong>중요:</strong> 3단계 실행 후 터미널 로그에 뜨는 <span className="underline decoration-amber-300 decoration-2">https://...trycloudflare.com</span> 주소를 복사하여 동료들에게 공유하세요.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2: GAS Web App Connection */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="bg-emerald-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
            데이터베이스(GAS) 연결 설정
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Google Apps Script 웹 앱 URL</label>
              <input 
                type="url" 
                value={url} 
                onChange={(e) => setUrl(e.target.value)} 
                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 focus:bg-white outline-none transition-all font-mono text-sm" 
                placeholder="https://script.google.com/macros/s/.../exec" 
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleTest} 
                disabled={testing} 
                className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-gray-200 transition-all disabled:opacity-50"
              >
                {testing ? '연결 확인 중...' : '연결 테스트'}
              </button>
              <button 
                onClick={() => onSave(url)} 
                disabled={!url} 
                className="flex-[2] py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all disabled:opacity-50"
              >
                설정 저장 및 동기화
              </button>
            </div>

            {testResult && (
              <div className={`p-5 rounded-2xl text-sm font-bold animate-in slide-in-from-top-2 ${testResult.success ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                {testResult.success ? '✅ 연결 성공: 데이터 동기화가 가능합니다.' : `❌ 연결 실패: ${testResult.message}`}
              </div>
            )}
            
            <div className="p-5 bg-slate-900 rounded-[2rem] text-white">
              <h4 className="text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">배포 팁</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Google Apps Script에서 코드를 수정했다면 반드시 <strong>[새 배포]</strong>를 클릭하고 액세스 권한을 <strong>[모든 사용자(Anyone)]</strong>로 설정해야 외부 앱에서 접근이 가능합니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CommandBox = ({ label, command, isCopied, onCopy, highlight }: any) => (
  <div className={`p-4 rounded-2xl border ${highlight ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-50 border-gray-100 text-gray-700'}`}>
    <div className="flex justify-between items-center mb-2">
      <span className={`text-[10px] font-bold uppercase tracking-wider ${highlight ? 'text-blue-100' : 'text-gray-400'}`}>{label}</span>
      <button onClick={onCopy} className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${highlight ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}>
        {isCopied ? '복사됨!' : '명령어 복사'}
      </button>
    </div>
    <code className={`block font-mono text-xs overflow-x-auto whitespace-nowrap scrollbar-hide ${highlight ? 'text-blue-50' : 'text-slate-600'}`}>
      {command}
    </code>
  </div>
);

export default ConnectionSettings;
