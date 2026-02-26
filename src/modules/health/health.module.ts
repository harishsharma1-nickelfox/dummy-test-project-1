import { Module } from '@nestjs/common';
import { HealthController } from '@modules/health/health.controller';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TerminusModule,
    HttpModule, // Required for HttpHealthIndicator
    TypeOrmModule.forFeature([]), // Required for TypeOrmHealthIndicator (even if no entities are passed)
  ],
  controllers: [HealthController],
})
export class HealthModule {}
