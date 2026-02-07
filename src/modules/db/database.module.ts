import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dbConfig } from 'src/config/envs';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      host: dbConfig.get('host'),
      port: dbConfig.get('port'),
      username: dbConfig.get('username'),
      password: dbConfig.get('password'),
      database: dbConfig.get('dbName'),
      synchronize: true,
      autoLoadEntities: true,
      type: 'postgres',
    }),
  ],
})
export class DbModule {}
