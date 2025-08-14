import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import databaseConfig from './auth/configs/database/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      inject: [databaseConfig.KEY],
      useFactory: (
        databaseConfigurations: ConfigType<typeof databaseConfig>,
      ) => {
        return {
          host: databaseConfigurations.database_host,
          type: databaseConfigurations.database_type,
          port: databaseConfigurations.database_port,
          username: databaseConfigurations.database_usermame,
          database: databaseConfigurations.database_database,
          password: databaseConfigurations.database_password,
          autoLoadEntities: databaseConfigurations.database_AutoLoadEntities,
          synchronize: databaseConfigurations.database_synchronize,
        };
      },
    }),
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
