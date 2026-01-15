
export enum UserRole {
  REQUESTER = '신청자',
  ADMIN = '관리자'
}

export enum RequestStatus {
  REQUESTED = '접수중',
  ACCEPTED = '접수완료',
  ORDERING = '발주진행',
  DELAYED = '발주지연',
  ORDER_COMPLETED = '발주완료',
  FINISHED = '처리완료',
  CANCELLED = '접수취소'
}

export interface User {
  userId: string;
  password?: string;
  name: string;
  employeeCode?: string;
  team: string;
  region: string;
  role: UserRole;
}

export interface PartRequest {
  requestNo: string;
  requestDate: string;
  requesterId: string;
  requesterName: string;
  employeeCode?: string;
  team: string;
  region: string;
  itemName: string;
  modelName?: string;
  serialNo?: string;
  quantity: number;
  assetNo: string;
  deliveryPlace: string;
  phone?: string;
  company?: string;
  remarks?: string;
  photoUrl?: string;
  status: RequestStatus;
  handler?: string;
  handlerRemarks?: string;
  orderDate?: string;
  expectedDeliveryDate?: string;
  receiptDate?: string;
  lastModified: string;
  lastModifiedBy: string;
}

export interface DashboardStats {
  requested: number;
  inProgress: number;
  completed: number;
  delayed: number;
  total: number;
}
