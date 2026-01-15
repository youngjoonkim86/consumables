
import React, { useState } from 'react';
import { PartRequest, RequestStatus, User, UserRole } from '../types';
import { STATUS_COLORS } from '../constants';

interface RequestListProps {
  user: User;
  requests: PartRequest[];
  onUpdateRequest: (requestNo: string, status: RequestStatus, remarks?: string) => void;
  // Added onSelectRequest to match App.tsx usage and support navigation to details
  onSelectRequest: (req: PartRequest) => void;
}

const RequestList: React.FC<RequestListProps> = ({ user, requests, onUpdateRequest, onSelectRequest }) => {
  const [filter, setFilter] = useState({
    search: '',
    status: 'ALL',
    region: 'ALL',
  });

  const filtered = requests.filter(r => {
    // Role based visibility
    if (user.role === UserRole.REQUESTER && r.requesterId !== user.userId) return false;
    
    // Filters
    if (filter.status !== 'ALL' && r.status !== filter.status) return false;
    if (filter.region !== 'ALL' && r.region !== filter.region) return false;
    if (filter.search && !r.itemName.toLowerCase().includes(filter.search.toLowerCase()) && !r.requestNo.includes(filter.search)) return false;
    
    return true;
  }).reverse();

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">신청 내역 관리</h2>
          <p className="text-gray-500">총 {filtered.length}건의 신청 내역이 있습니다.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <input 
            type="text" 
            placeholder="부품명 또는 신청번호 검색"
            className="px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-64"
            value={filter.search}
            onChange={e => setFilter(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>
      </header>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        <FilterChip active={filter.status === 'ALL'} label="전체" onClick={() => setFilter(p => ({ ...p, status: 'ALL' }))} />
        {Object.values(RequestStatus).map(status => (
          <FilterChip 
            key={status} 
            active={filter.status === status} 
            label={status} 
            onClick={() => setFilter(p => ({ ...p, status }))} 
          />
        ))}
      </div>

      {/* List Table (Desktop) / Cards (Mobile) */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider border-b">
              <tr>
                <th className="px-6 py-4">신청정보</th>
                <th className="px-6 py-4">부품명/수량</th>
                <th className="px-6 py-4">지역/팀</th>
                <th className="px-6 py-4">상태</th>
                <th className="px-6 py-4">최종수정</th>
                <th className="px-6 py-4 text-right">작업</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(req => (
                // Added cursor-pointer and onClick to the row for selecting the request
                <tr 
                  key={req.requestNo} 
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => onSelectRequest(req)}
                >
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-900">#{req.requestNo}</p>
                    <p className="text-xs text-gray-500">{new Date(req.requestDate).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400">{req.requesterName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {req.photoUrl ? (
                        <img src={req.photoUrl} className="w-10 h-10 rounded-lg object-cover" alt="part" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">⚙️</div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{req.itemName}</p>
                        <p className="text-xs text-gray-500">수량: {req.quantity}개 • {req.assetNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700">{req.region}</p>
                    <p className="text-xs text-gray-500">{req.team}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_COLORS[req.status]}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-500">{new Date(req.lastModified).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400">{req.lastModifiedBy}</p>
                  </td>
                  {/* Added stopPropagation to prevent row click when clicking action buttons */}
                  <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <ActionButtons 
                      user={user} 
                      request={req} 
                      onUpdate={onUpdateRequest} 
                    />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-gray-400">
                    검색 결과가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const FilterChip: React.FC<{ active: boolean; label: string; onClick: () => void }> = ({ active, label, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
      active 
        ? 'bg-blue-600 text-white' 
        : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-400'
    }`}
  >
    {label}
  </button>
);

const ActionButtons: React.FC<{ 
  user: User; 
  request: PartRequest; 
  onUpdate: (requestNo: string, status: RequestStatus, remarks?: string) => void 
}> = ({ user, request, onUpdate }) => {
  const isAdmin = user.role === UserRole.ADMIN;

  if (isAdmin) {
    return (
      <div className="flex items-center justify-end gap-2">
        {request.status === RequestStatus.REQUESTED && (
          <button 
            onClick={() => onUpdate(request.requestNo, RequestStatus.ACCEPTED, '접수 승인됨')}
            className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-lg"
          >
            접수
          </button>
        )}
        {[RequestStatus.ACCEPTED, RequestStatus.DELAYED].includes(request.status) && (
          <button 
            onClick={() => onUpdate(request.requestNo, RequestStatus.ORDERING, '발주 시작')}
            className="px-3 py-1 bg-yellow-600 text-white text-xs font-bold rounded-lg"
          >
            발주
          </button>
        )}
        {request.status === RequestStatus.ORDERING && (
          <button 
            onClick={() => onUpdate(request.requestNo, RequestStatus.ORDER_COMPLETED, '발주 완료')}
            className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded-lg"
          >
            완료
          </button>
        )}
        <button className="p-1 hover:bg-gray-100 rounded text-gray-400">•••</button>
      </div>
    );
  }

  // Requester actions
  return (
    <div className="flex items-center justify-end gap-2">
      {request.status === RequestStatus.REQUESTED && (
        <button 
          onClick={() => onUpdate(request.requestNo, RequestStatus.CANCELLED)}
          className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg"
        >
          취소
        </button>
      )}
      {request.status === RequestStatus.ORDER_COMPLETED && (
        <button 
          onClick={() => onUpdate(request.requestNo, RequestStatus.FINISHED)}
          className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded-lg shadow-sm"
        >
          수령 확인
        </button>
      )}
    </div>
  );
};

export default RequestList;
