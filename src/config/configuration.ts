export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    url: process.env.DATABASE_URL || './data/my_apps.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'changeme_use_a_long_random_string_in_production',
    expiration: process.env.JWT_EXPIRATION || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'changeme_refresh_secret',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  mail: {
    host: process.env.MAIL_HOST || 'smtp.example.com',
    port: parseInt(process.env.MAIL_PORT || '587', 10),
    user: process.env.MAIL_USER || 'user@example.com',
    password: process.env.MAIL_PASSWORD || 'password',
    from: process.env.MAIL_FROM || 'no-reply@example.com',
  },
  upload: {
    dest: process.env.UPLOAD_DEST || './uploads',
    maxFileSizeMb: parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB || '5', 10),
    allowedMimeTypes: process.env.UPLOAD_ALLOWED_MIMETYPES ? process.env.UPLOAD_ALLOWED_MIMETYPES.split(',') : ['image/jpeg', 'image/png', 'application/pdf'],
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
});
