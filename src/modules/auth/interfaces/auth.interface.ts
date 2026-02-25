export interface IAuthService {
  register(user: any): Promise<AuthResponse>;
  login(user: any): Promise<AuthResponse>;
  logout(token: string): Promise<AuthResponse>;
  forgotPassword(email: string): Promise<AuthResponse>;
  resetPassword(token: string, password: string): Promise<AuthResponse>;
  verifyEmail(token: string): Promise<AuthResponse>;
  getUserProfile(token: string): Promise<AuthResponse>;
  updateUserProfile(token: string, user: any): Promise<AuthResponse>;
  getAllUsers(query: AuthQueryParams): Promise<AuthResponse>;
  getUserById(token: string, id: number): Promise<AuthResponse>;
  updateUser(token: string, id: number, user: any): Promise<AuthResponse>;
  deleteUser(token: string, id: number): Promise<AuthResponse>;
}

export interface IAuthRepository {
  createUser(user: any): Promise<any>;
  getUserByEmail(email: string): Promise<any>;
  getUserById(id: number): Promise<any>;
  updateUser(id: number, user: any): Promise<any>;
  deleteUser(id: number): Promise<any>;
  getAllUsers(query: AuthQueryParams): Promise<any>;
  verifyUserEmail(token: string): Promise<any>;
  resetUserPassword(token: string, password: string): Promise<any>;
}

export interface AuthQueryParams {
  page: number;
  limit: number;
  sortBy: string;
  orderBy: string;
  email: string;
  role: string;
  status: string;
}

export interface AuthResponse {
  status: number;
  message: string;
  data: any;
  error: any;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
