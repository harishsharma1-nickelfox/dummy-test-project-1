export interface INotificationsService {
  createNotification(notification: Notification): Promise<Notification>;
  getNotifications(params: NotificationsQueryParams): Promise<NotificationsResponse>;
  getNotificationById(id: string): Promise<Notification | null>;
  updateNotification(id: string, notification: Notification): Promise<Notification | null>;
  deleteNotification(id: string): Promise<boolean>;
}

export interface INotificationsRepository {
  createNotification(notification: Notification): Promise<Notification>;
  getNotifications(params: NotificationsQueryParams): Promise<Notification[]>;
  getNotificationById(id: string): Promise<Notification | null>;
  updateNotification(id: string, notification: Notification): Promise<Notification | null>;
  deleteNotification(id: string): Promise<boolean>;
}

export interface NotificationsQueryParams {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filter: {
    type: string;
    userId: string;
    status: string;
  };
}

export interface NotificationsResponse {
  data: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Notification {
  id: string;
  type: string;
  userId: string;
  message: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
