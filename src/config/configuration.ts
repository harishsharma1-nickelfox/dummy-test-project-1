export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    url: process.env.DATABASE_URL || './data/my_autos.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'supersecretjwtkey',
    expiration: process.env.JWT_EXPIRATION || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'supersecretjwtrefreshkey',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  upload: {
    destination: process.env.UPLOAD_DEST || './uploads',
    maxFileSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE || '5242880', 10), // 5MB
    allowedMimeTypes: (process.env.UPLOAD_ALLOWED_MIME_TYPES || 'image/jpeg,image/png,application/pdf').split(','),
  },
  mail: {
    host: process.env.MAIL_HOST || 'smtp.example.com',
    port: parseInt(process.env.MAIL_PORT || '587', 10),
    user: process.env.MAIL_USER || 'user@example.com',
    pass: process.env.MAIL_PASS || 'password',
    from: process.env.MAIL_FROM || 'no-reply@example.com',
    enabled: process.env.MAIL_ENABLED === 'true',
  },
});
