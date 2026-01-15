
import { PartRequest, RequestStatus, User } from '../types';

const WEBHOOK_CONFIG_KEY = 'parts_ordering_webhook_url';
const CACHE_KEY = 'parts_ordering_cache';

export const dataService = {
  getWebhookUrl: (): string => localStorage.getItem(WEBHOOK_CONFIG_KEY) || '',
  setWebhookUrl: (url: string) => {
    const cleanUrl = url.trim().replace(/\/$/, '');
    localStorage.setItem(WEBHOOK_CONFIG_KEY, cleanUrl);
  },

  testConnection: async (url: string): Promise<{success: boolean, message: string, count?: number}> => {
    if (!url.startsWith('https://script.google.com/')) {
      return { success: false, message: '올바른 Google Apps Script URL이 아닙니다.' };
    }
    try {
      // CORS 사전 검사를 피하기 위해 헤더를 제거한 Simple Request 방식 사용
      const response = await fetch(`${url}?action=getRequests`, {
        method: 'GET',
        mode: 'cors'
      });
      
      if (!response.ok) throw new Error('서버 응답 오류');
      
      const data = await response.json();
      if (Array.isArray(data)) {
        return { success: true, message: `연결 성공! (데이터: ${data.length}건)`, count: data.length };
      }
      return { success: false, message: '데이터 형식이 올바르지 않습니다.' };
    } catch (e) {
      console.error("Connection Test Error:", e);
      return { success: false, message: '연결 실패: URL 또는 배포 설정(액세스 권한: 모든 사용자)을 확인하세요.' };
    }
  },

  getRequests: async (): Promise<PartRequest[]> => {
    const url = dataService.getWebhookUrl();
    if (!url) return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');

    try {
      const response = await fetch(`${url}?action=getRequests`, {
        method: 'GET',
        mode: 'cors'
      });
      
      const data = await response.json();
      if (Array.isArray(data)) {
        const sanitized = data.map(item => ({
          ...item,
          quantity: Number(item.quantity) || 0,
          requestDate: item.requestDate || new Date().toISOString()
        })) as PartRequest[];
        
        localStorage.setItem(CACHE_KEY, JSON.stringify(sanitized));
        return sanitized;
      }
      return [];
    } catch (e) {
      console.error("Fetch Error:", e);
      return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
    }
  },

  addRequest: async (req: any, user: User): Promise<void> => {
    const requestNo = `PR-${Date.now().toString().slice(-8)}`;
    const newRequest: PartRequest = { 
      ...req, 
      requestNo,
      requestDate: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      lastModifiedBy: user.userId,
      status: RequestStatus.REQUESTED
    };

    const url = dataService.getWebhookUrl();
    if (url) {
      try {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action: 'addRequest', data: newRequest })
        });
      } catch (e) { console.error(e); }
    }
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
    localStorage.setItem(CACHE_KEY, JSON.stringify([...cached, newRequest]));
  },

  updateStatus: async (requestNo: string, status: RequestStatus, user: User, remarks?: string, extra?: any): Promise<void> => {
    const payload = {
      requestNo,
      status,
      handlerRemarks: remarks,
      lastModified: new Date().toISOString(),
      lastModifiedBy: user.userId,
      ...extra
    };

    const url = dataService.getWebhookUrl();
    if (url) {
      try {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action: 'updateStatus', data: payload })
        });
      } catch (e) { console.error(e); }
    }

    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
    const idx = cached.findIndex((r: any) => r.requestNo === requestNo);
    if (idx !== -1) {
      cached[idx] = { ...cached[idx], ...payload };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
    }
  },

  updateUserProfile: async (user: User): Promise<void> => {
    const url = dataService.getWebhookUrl();
    if (url) {
      try {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ action: 'updateUser', data: user })
        });
      } catch (e) { console.error("User Update Error:", e); }
    }
    localStorage.setItem('parts_ordering_user', JSON.stringify(user));
  },

  changePassword: async (userId: string, newPass: string): Promise<void> => {
    const url = dataService.getWebhookUrl();
    if (url) {
      try {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          body: JSON.stringify({ 
            action: 'changePassword', 
            data: { userId, password: newPass } 
          })
        });
      } catch (e) { console.error("Password Change Error:", e); }
    }
  }
};
