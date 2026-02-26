export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    url: process.env.DATABASE_URL ?? './data/my_appss.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'changeme_use_a_long_random_string_in_production',
    expiration: process.env.JWT_EXPIRATION ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'changeme_refresh_secret',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION ?? '7d',
  },
  mail: {
    host: process.env.MAIL_HOST ?? 'smtp.example.com',
    port: parseInt(process.env.MAIL_PORT ?? '587', 10),
    secure: process.env.MAIL_SECURE === 'true',
    user: process.env.MAIL_USER ?? 'user@example.com',
    password: process.env.MAIL_PASSWORD ?? 'password',
    from: process.env.MAIL_FROM ?? 'no-reply@example.com',
  },
  uploads: {
    destination: process.env.UPLOAD_DEST ?? './uploads',
    maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB ?? '5', 10),
    allowedFileTypes: (process.env.ALLOWED_FILE_TYPES ?? 'jpeg,png,gif,pdf').split(','),
  },
  logLevel: process.env.LOG_LEVEL ?? 'info',
});
