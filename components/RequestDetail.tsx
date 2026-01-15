
import React, { useState } from 'react';
import { PartRequest, RequestStatus, User, UserRole } from '../types';
import { STATUS_COLORS } from '../constants';

interface RequestDetailProps {
  user: User;
  request: PartRequest;
  onUpdate: (requestNo: string, status: RequestStatus, remarks?: string, extra?: any) => void;
  onBack: () => void;
}

const RequestDetail: React.FC<RequestDetailProps> = ({ user, request, onUpdate, onBack }) => {
  const isAdmin = user.role === UserRole.ADMIN;
  const [adminForm, setAdminForm] = useState({
    status: request.status,
    handler: request.handler || user.name,
    handlerRemarks: request.handlerRemarks || '',
    expectedDeliveryDate: request.expectedDeliveryDate || '',
  });

  const handleAdminUpdate = () => {
    onUpdate(request.requestNo, adminForm.status, adminForm.handlerRemarks, {
      handler: adminForm.handler,
      expectedDeliveryDate: adminForm.expectedDeliveryDate
    });
  };

  const steps = [
    RequestStatus.REQUESTED,
    RequestStatus.ACCEPTED,
    RequestStatus.ORDERING,
    RequestStatus.ORDER_COMPLETED,
    RequestStatus.FINISHED
  ];

  const currentStepIdx = steps.indexOf(request.status);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in duration-300">
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
          <span>←</span> 목록으로
        </button>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${STATUS_COLORS[request.status]}`}>
            {request.status}
          </span>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex justify-between relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 z-0"></div>
          <div className="absolute top-1/2 left-0 h-1 bg-blue-500 -translate-y-1/2 z-0 transition-all duration-500" style={{ width: `${(Math.max(0, currentStepIdx) / (steps.length - 1)) * 100}%` }}></div>
          
          {steps.map((step, idx) => (
            <div key={step} className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-colors border-4 ${idx <= currentStepIdx ? 'bg-blue-600 text-white border-blue-100' : 'bg-white text-gray-300 border-gray-50'}`}>
                {idx + 1}
              </div>
              <span className={`text-[10px] font-bold ${idx <= currentStepIdx ? 'text-blue-600' : 'text-gray-400'}`}>{step}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">📑 신청 상세 정보</h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-8">
              <InfoItem label="신청번호" value={request.requestNo} />
              <InfoItem label="신청일시" value={new Date(request.requestDate).toLocaleString()} />
              <InfoItem label="신청자" value={`${request.requesterName} (${request.team})`} />
              <InfoItem label="지역" value={request.region} />
              <div className="col-span-2 h-px bg-gray-100"></div>
              <InfoItem label="품명" value={request.itemName} highlighted />
              <InfoItem label="모델명" value={request.modelName || '-'} />
              <InfoItem label="수량" value={`${request.quantity}개`} highlighted />
              <InfoItem label="관리번호" value={request.assetNo} />
              <InfoItem label="시리얼번호" value={request.serialNo || '-'} />
              <InfoItem label="수령지" value={request.deliveryPlace} />
              <div className="col-span-2">
                <p className="text-xs text-gray-400 mb-1">비고</p>
                <p className="text-sm bg-gray-50 p-4 rounded-xl text-gray-700 whitespace-pre-wrap">{request.remarks || '비고 없음'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Photo */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="font-bold mb-4">📸 현장 사진</h3>
            {request.photoUrl ? (
              <img src={request.photoUrl} alt="Part" className="w-full rounded-2xl aspect-square object-cover shadow-sm" />
            ) : (
              <div className="aspect-square bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300">사진 없음</div>
            )}
          </div>

          {/* Admin Actions or Receipt Confirmation */}
          {isAdmin ? (
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl space-y-6">
              <h3 className="text-lg font-bold border-b border-slate-800 pb-4">⚙️ 관리자 처리</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">상태 변경</label>
                  <select 
                    value={adminForm.status} 
                    onChange={e => setAdminForm(p => ({ ...p, status: e.target.value as RequestStatus }))}
                    className="w-full bg-slate-800 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {Object.values(RequestStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">담당자 비고</label>
                  <textarea 
                    value={adminForm.handlerRemarks}
                    onChange={e => setAdminForm(p => ({ ...p, handlerRemarks: e.target.value }))}
                    className="w-full bg-slate-800 border-none rounded-xl px-4 py-2 outline-none h-24 resize-none"
                    placeholder="처리 내용을 입력하세요"
                  />
                </div>
                <button onClick={handleAdminUpdate} className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all">
                  저장하기
                </button>
              </div>
            </div>
          ) : (
            request.status === RequestStatus.ORDER_COMPLETED && (
              <button 
                onClick={() => onUpdate(request.requestNo, RequestStatus.FINISHED, '사용자 수령 확인')}
                className="w-full py-5 bg-green-600 text-white rounded-3xl font-bold shadow-lg shadow-green-200"
              >
                ✅ 수령 확인 완료
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, highlighted }: any) => (
  <div>
    <p className="text-xs text-gray-400 mb-1">{label}</p>
    <p className={`text-sm font-medium ${highlighted ? 'text-blue-600 font-bold' : 'text-gray-900'}`}>{value}</p>
  </div>
);

export default RequestDetail;
