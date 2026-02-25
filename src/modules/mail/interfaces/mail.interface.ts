export interface IMailService {
  sendMail(mail: Mail): Promise<MailResponse>;
  getMails(queryParams: MailQueryParams): Promise<MailResponse>;
  getMailById(id: string): Promise<MailResponse>;
  updateMail(id: string, mail: Mail): Promise<MailResponse>;
  deleteMail(id: string): Promise<MailResponse>;
}

export interface IMailRepository {
  createMail(mail: Mail): Promise<Mail>;
  findMails(queryParams: MailQueryParams): Promise<Mail[]>;
  findMailById(id: string): Promise<Mail | null>;
  updateMail(id: string, mail: Mail): Promise<Mail>;
  deleteMail(id: string): Promise<void>;
}

export interface MailQueryParams {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filter: {
    sender?: string;
    recipient?: string;
    subject?: string;
    body?: string;
  };
}

export interface Mail {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MailResponse {
  data: Mail | Mail[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  message: string;
  statusCode: number;
}
