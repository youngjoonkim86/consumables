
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
  const [copied, setCopied] = useState(false);

  const handleTest = async () => {
    if (!url) return;
    setTesting(true);
    setTestResult(null);
    const result = await dataService.testConnection(url);
    setTestResult(result);
    setTesting(false);
  };

  const masterScript = `/**
 * 부품 발주 시스템 마스터 스크립트 (V8 - 자동 시트 생성 및 에러 방지 버전)
 */

const CONFIG = {
  SHEETS: { REQUESTS: "신청내역", USERS: "사용자관리" },
  HEADERS: {
    REQUESTS: ["requestNo", "requestDate", "requesterId", "requesterName", "employeeCode", "team", "region", "itemName", "modelName", "serialNo", "quantity", "assetNo", "deliveryPlace", "phone", "company", "remarks", "photoUrl", "status", "handler", "handlerRemarks", "orderDate", "expectedDeliveryDate", "receiptDate", "lastModified", "lastModifiedBy"],
    USERS: ["userId", "password", "name", "employeeCode", "team", "region", "role"]
  }
};

/**
 * 시트 존재 여부를 확인하고 없으면 생성하는 핵심 함수
 */
function ensureSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  Object.keys(CONFIG.SHEETS).forEach(key => {
    const sheetName = CONFIG.SHEETS[key];
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      const headers = CONFIG.HEADERS[key];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers])
           .setFontWeight("bold").setBackground(key === 'USERS' ? "#e3f2fd" : "#f3f3f3");
      sheet.setFrozenRows(1);
      
      // 사용자관리 시트 최초 생성 시 관리자 계정 추가
      if (key === 'USERS') {
        sheet.appendRow(["admin", "1234", "시스템 관리자", "ADMIN-001", "운영본부", "서울", "관리자"]);
      }
    }
  });
}

function initSystem() {
  ensureSheets();
  Logger.log("V8 시스템 시트 확인 및 초기화 완료");
}

function doGet(e) {
  ensureSheets(); // 요청 시마다 시트 체크 (안전장치)
  const action = e.parameter.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  try {
    if (action === 'getRequests') {
      const sheet = ss.getSheetByName(CONFIG.SHEETS.REQUESTS);
      const data = sheet.getDataRange().getValues();
      if (data.length <= 1) return createJsonResponse([]);
      const headers = data[0];
      const rows = data.slice(1).map(row => {
        let obj = {};
        headers.forEach((h, i) => { obj[h] = row[i]; });
        return obj;
      });
      return createJsonResponse(rows);
    }
    return createJsonResponse({ status: "connected", version: "V8" });
  } catch (err) {
    return createJsonResponse({ error: err.toString() });
  }
}

function doPost(e) {
  ensureSheets();
  try {
    const postData = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (postData.action === 'addRequest') {
      const sheet = ss.getSheetByName(CONFIG.SHEETS.REQUESTS);
      const row = CONFIG.HEADERS.REQUESTS.map(h => postData.data[h] || "");
      sheet.appendRow(row);
    } 
    else if (postData.action === 'updateStatus') {
      const sheet = ss.getSheetByName(CONFIG.SHEETS.REQUESTS);
      updateOrInsertRow(sheet, "requestNo", postData.data.requestNo, postData.data);
    }
    else if (postData.action === 'updateUser' || postData.action === 'changePassword') {
      const sheet = ss.getSheetByName(CONFIG.SHEETS.USERS);
      updateOrInsertRow(sheet, "userId", postData.data.userId, postData.data);
    }

    return createJsonResponse({ status: "success" });
  } catch (err) {
    return createJsonResponse({ status: "error", message: err.toString() });
  }
}

function updateOrInsertRow(sheet, keyName, keyValue, updateData) {
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const keyIdx = headers.indexOf(keyName);
  let foundRowIdx = -1;
  
  // 정확한 비교를 위해 문자열로 변환하여 탐색
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyIdx]) === String(keyValue)) {
      foundRowIdx = i + 1;
      break;
    }
  }
  
  if (foundRowIdx > 0) {
    Object.keys(updateData).forEach(key => {
      const colIdx = headers.indexOf(key);
      if (colIdx > -1) sheet.getRange(foundRowIdx, colIdx + 1).setValue(updateData[key]);
    });
  } else {
    // 신규 데이터 추가
    const newRow = headers.map(h => updateData[h] || "");
    sheet.appendRow(newRow);
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in duration-700">
      <header className="bg-white p-8 rounded-3xl shadow-sm border border-blue-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-emerald-200">🛠️</div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">시스템 안정화 가이드 (V8)</h2>
            <p className="text-gray-500">getUi() 오류 해결 및 사용자 관리 자동 동기화 버전입니다.</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-6 bg-emerald-600 rounded-full"></span>
                1. 최신 마스터 스크립트 (V8)
              </h3>
              <button 
                onClick={() => { navigator.clipboard.writeText(masterScript); setCopied(true); setTimeout(() => setCopied(false), 2000); }} 
                className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${copied ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
              >
                {copied ? '✅ 복사 완료' : '코드 복사'}
              </button>
            </div>
            <div className="bg-slate-950 rounded-2xl p-5 border-4 border-slate-900 relative">
              <pre className="text-[11px] text-emerald-300 font-mono leading-relaxed overflow-x-auto max-h-[300px] scrollbar-hide">{masterScript}</pre>
              <div className="absolute bottom-4 right-4 bg-emerald-600/20 text-emerald-400 text-[10px] px-2 py-1 rounded-md backdrop-blur-md border border-emerald-600/30">안정성 보강 완료</div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-emerald-600 rounded-full"></span>
              2. 웹 앱 URL 재설정
            </h3>
            <input 
              type="url" 
              value={url} 
              onChange={(e) => setUrl(e.target.value)} 
              className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 focus:bg-white outline-none transition-all font-mono text-sm" 
              placeholder="https://script.google.com/macros/s/.../exec" 
            />
            <div className="flex gap-3">
              <button onClick={handleTest} disabled={testing} className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-gray-200 transition-all disabled:opacity-50">연결 테스트</button>
              <button onClick={() => onSave(url)} disabled={!url} className="flex-[2] py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all disabled:opacity-50">설정 저장</button>
            </div>
            {testResult && (
              <div className={`p-5 rounded-2xl text-sm font-bold animate-in slide-in-from-top-2 ${testResult.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {testResult.success ? '✅ ' : '❌ '} {testResult.message}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 p-8 rounded-[2.5rem] space-y-4">
            <h4 className="font-bold text-blue-800 flex items-center gap-2">💡 해결 방법: getUi 오류</h4>
            <div className="space-y-3 text-xs text-blue-700 leading-relaxed">
              <p>현재 발생한 <strong>Cannot call getUi()</strong> 에러는 위 <strong>V8 코드</strong>로 교체하면 즉시 해결됩니다.</p>
              <p>코드를 교체한 후 별도로 함수를 실행할 필요 없이, 앱에서 <strong>[설정 저장]</strong> 후 데이터를 입력하면 시트가 자동으로 생성됩니다.</p>
            </div>
          </div>
          
          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] space-y-4 shadow-xl">
            <h4 className="font-bold flex items-center gap-2 text-emerald-400">✅ 업데이트 확인사항</h4>
            <ul className="text-[11px] space-y-2 text-slate-400 list-disc ml-4">
              <li>비밀번호 변경 즉시 시트 반영</li>
              <li>사용자 정보(팀, 지역) 실시간 동기화</li>
              <li>시트 자동 생성 및 초기화 로직 강화</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionSettings;
