import { Module } from '@nestjs/common';
import { HealthController } from '@modules/health/health.controller';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios'; // RULE 2

@Module({
  imports: [
    TerminusModule,
    HttpModule, // RULE 2
  ],
  controllers: [HealthController],
})
export class HealthModule {}
