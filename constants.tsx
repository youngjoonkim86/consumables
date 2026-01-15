
import React from 'react';
import { RequestStatus } from './types';

export const STATUS_COLORS: Record<RequestStatus, string> = {
  [RequestStatus.REQUESTED]: 'bg-blue-100 text-blue-800 border-blue-200',
  [RequestStatus.ACCEPTED]: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  [RequestStatus.ORDERING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [RequestStatus.DELAYED]: 'bg-red-100 text-red-800 border-red-200',
  [RequestStatus.ORDER_COMPLETED]: 'bg-green-100 text-green-800 border-green-200',
  [RequestStatus.FINISHED]: 'bg-gray-100 text-gray-800 border-gray-200',
  [RequestStatus.CANCELLED]: 'bg-gray-300 text-gray-600 border-gray-400',
};

export const REGIONS = ['서울', '경기', '인천', '대전', '대구', '부산', '광주', '울산', '강원', '충청', '경상', '전라', '제주'];
export const TEAMS = ['서비스1팀', '서비스2팀', '수리팀', '설치팀', '운영팀'];
