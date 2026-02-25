import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggingController } from './logging.controller';
import { LoggingService } from './logging.service';
import { LoggingRepository } from './logging.repository';
import { Logging } from './entities/logging.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Logging])],
  controllers: [LoggingController],
  providers: [LoggingService, LoggingRepository],
  exports: [LoggingService],
})
export class LoggingModule {}
