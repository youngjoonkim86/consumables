
import { PartRequest, RequestStatus, UserRole, User } from '../types';

const USER_KEY = 'parts_ordering_user';

export const mockDb = {
  getRequests: (): PartRequest[] => {
    // 실제 데이터는 dataService에서 처리하므로 여기선 빈 배열 또는 타입 정의만 유지
    return [];
  },
  
  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  login: (userId: string, role: UserRole): User => {
    // 실제 운영 환경에선 비밀번호 체크 로직이 들어가겠지만 데모이므로 ID 기반 분기
    const isActuallyAdmin = userId.toLowerCase().includes('admin');
    const finalRole = isActuallyAdmin ? UserRole.ADMIN : UserRole.REQUESTER;
    
    const user: User = {
      userId: userId,
      name: isActuallyAdmin ? '시스템 관리자' : `${userId} 기사님`,
      role: finalRole,
      team: isActuallyAdmin ? '운영본부' : '서비스1팀',
      region: '서울',
      employeeCode: isActuallyAdmin ? undefined : 'EMP-' + Math.floor(Math.random() * 1000)
    };
    
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(USER_KEY);
  }
};
