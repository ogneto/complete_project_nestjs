import { registerAs } from '@nestjs/config';

export default registerAs('databaseConfigurations', () => {
  return {
    database_host: process.env.DB_HOST,
    database_port: Number(process.env.DB_PORT ?? 5433),
    database_type: process.env.DB_TYPE as 'postgres',
    database_usermame: process.env.DB_USERNAME,
    database_password: process.env.DB_PASSWORD,
    database_database: process.env.DB_DATABASE,
    database_AutoLoadEntities: Boolean(process.env.DB_ALE),
    database_synchronize: Boolean(process.env.DB_SY),
  };
});
