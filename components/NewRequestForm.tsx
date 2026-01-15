
import React, { useState, useRef } from 'react';
import { User, RequestStatus, PartRequest } from '../types';
import { REGIONS, TEAMS } from '../constants';
import { analyzePartPhoto } from '../services/geminiService';

interface NewRequestFormProps {
  user: User;
  onSubmit: (data: Omit<PartRequest, 'requestNo' | 'requestDate' | 'lastModified' | 'lastModifiedBy'>) => void;
}

const NewRequestForm: React.FC<NewRequestFormProps> = ({ user, onSubmit }) => {
  const [formData, setFormData] = useState({
    itemName: '',
    modelName: '',
    serialNo: '',
    quantity: 1,
    assetNo: '',
    deliveryPlace: '',
    phone: '',
    company: '',
    remarks: '',
    photoUrl: '',
    region: user.region,
    team: user.team,
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setFormData(prev => ({ ...prev, photoUrl: base64 }));
      
      // Auto-analyze with Gemini
      setAnalyzing(true);
      const analysis = await analyzePartPhoto(base64);
      setAnalysisResult(analysis);
      setAnalyzing(false);
      
      // If component type was found, help fill the form
      if (analysis.componentType && analysis.componentType !== "분석 실패") {
        setFormData(prev => ({ 
          ...prev, 
          itemName: prev.itemName || analysis.componentType,
          remarks: prev.remarks ? `${prev.remarks}\n\n[AI 분석]: ${analysis.conditionNotes}` : `[AI 분석]: ${analysis.conditionNotes}`
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemName || !formData.assetNo || !formData.quantity) {
      alert('필수 항목을 모두 입력해주세요.');
      return;
    }

    onSubmit({
      ...formData,
      requesterId: user.userId,
      requesterName: user.name,
      employeeCode: user.employeeCode,
      status: RequestStatus.REQUESTED,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header>
        <h2 className="text-2xl font-bold text-gray-900">새 부품 발주 신청</h2>
        <p className="text-gray-500">정확한 부품 수령을 위해 상세 정보를 입력해주세요.</p>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side: Form Fields */}
        <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <span className="text-blue-600">📝</span> 기본 정보
          </h3>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">부품명 *</label>
              <input 
                type="text" required
                value={formData.itemName}
                onChange={e => setFormData(prev => ({ ...prev, itemName: e.target.value }))}
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="예: 메인 컨트롤 보드"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">수량 *</label>
                <input 
                  type="number" required min="1"
                  value={formData.quantity}
                  onChange={e => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) }))}
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">장비 관리번호 *</label>
                <input 
                  type="text" required
                  value={formData.assetNo}
                  onChange={e => setFormData(prev => ({ ...prev, assetNo: e.target.value }))}
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="예: ASSET-001"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">지역</label>
                <select 
                  value={formData.region}
                  onChange={e => setFormData(prev => ({ ...prev, region: e.target.value }))}
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">소속팀</label>
                <select 
                  value={formData.team}
                  onChange={e => setFormData(prev => ({ ...prev, team: e.target.value }))}
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">수령지 *</label>
              <input 
                type="text" required
                value={formData.deliveryPlace}
                onChange={e => setFormData(prev => ({ ...prev, deliveryPlace: e.target.value }))}
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="정확한 주소 또는 부서명"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">기타 비고</label>
              <textarea 
                rows={3}
                value={formData.remarks}
                onChange={e => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                placeholder="추가 요청 사항을 입력하세요"
              />
            </div>
          </div>
        </div>

        {/* Right Side: Photo & AI */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <span className="text-blue-600">📸</span> 부품 사진 (AI 분석 지원)
            </h3>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="relative aspect-square rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors overflow-hidden group"
            >
              {formData.photoUrl ? (
                <>
                  <img src={formData.photoUrl} alt="Part" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                    변경하기
                  </div>
                </>
              ) : (
                <>
                  <span className="text-4xl mb-2">📷</span>
                  <p className="text-sm font-medium text-gray-500">부품 사진을 업로드하세요</p>
                  <p className="text-xs text-gray-400 mt-1">최대 5MB, JPG/PNG</p>
                </>
              )}
            </div>
            <input 
              type="file" accept="image/*" className="hidden" 
              ref={fileInputRef} onChange={handleFileChange} 
            />

            {/* AI Analysis View */}
            {(analyzing || analysisResult) && (
              <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100">
                <div className="flex items-center gap-2 mb-3">
                  <div className="animate-pulse bg-blue-400 w-2 h-2 rounded-full"></div>
                  <h4 className="text-sm font-bold text-blue-800">Smart AI 분석 결과</h4>
                </div>
                {analyzing ? (
                  <p className="text-xs text-blue-600 animate-pulse">부품 이미지를 분석하는 중입니다...</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    <p className="text-blue-700"><strong>분류:</strong> {analysisResult.componentType}</p>
                    <p className="text-blue-700"><strong>예상 기능:</strong> {analysisResult.likelyFunction}</p>
                    <p className="text-blue-700 italic">"{analysisResult.conditionNotes}"</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <button 
            type="submit"
            className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 transition-all transform active:scale-95"
          >
            발주 신청 완료하기
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewRequestForm;
