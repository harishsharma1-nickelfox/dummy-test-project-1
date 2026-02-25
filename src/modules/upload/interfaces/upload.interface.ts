export interface IUploadService {
  uploadFile(file: Express.Multer.File, userId: string): Promise<UploadResponse>;
  getUploads(queryParams: UploadQueryParams): Promise<UploadResponse>;
  getUploadById(id: string): Promise<UploadResponse>;
  deleteUpload(id: string): Promise<UploadResponse>;
}

export interface IUploadRepository {
  saveUpload(file: Express.Multer.File, userId: string): Promise<any>;
  findUploads(queryParams: UploadQueryParams): Promise<any>;
  findUploadById(id: string): Promise<any>;
  deleteUpload(id: string): Promise<any>;
}

export interface UploadQueryParams {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filter: {
    filename?: string;
    mimeType?: string;
    userId?: string;
  };
}

export interface UploadResponse {
  status: 'success' | 'error';
  message: string;
  data: {
    id: string;
    filename: string;
    mimeType: string;
    userId: string;
    uploadedAt: Date;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
