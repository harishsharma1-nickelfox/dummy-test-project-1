export interface ILoggingService {
  createLog(log: any): Promise<LoggingResponse>;
  getLogs(queryParams: LoggingQueryParams): Promise<LoggingResponse>;
  getLogById(id: string): Promise<LoggingResponse>;
  updateLog(id: string, log: any): Promise<LoggingResponse>;
  deleteLog(id: string): Promise<LoggingResponse>;
}

export interface ILoggingRepository {
  createLog(log: any): Promise<any>;
  getLogs(queryParams: LoggingQueryParams): Promise<any[]>;
  getLogById(id: string): Promise<any>;
  updateLog(id: string, log: any): Promise<any>;
  deleteLog(id: string): Promise<void>;
}

export interface LoggingQueryParams {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filter: {
    level: string;
    message: string;
    timestamp: {
      start: Date;
      end: Date;
    };
  };
}

export interface LoggingResponse {
  data: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  message: string;
  success: boolean;
  timestamp: Date;
}
