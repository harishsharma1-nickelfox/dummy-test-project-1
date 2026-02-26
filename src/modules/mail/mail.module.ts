import { Module } from '@nestjs/common';
import { MailService } from '@app/modules/mail/mail.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [MailService],
  exports: [MailService], // Rule 11: MailService must be exported
})
export class MailModule {}
