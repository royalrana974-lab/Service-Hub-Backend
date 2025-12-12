import { Module } from '@nestjs/common';
import { ProviderController } from './provider.controller';
import { DrizzleModule } from 'src/db/drizzle.module';
import { ProviderService } from './provider.service';

@Module({
  imports: [DrizzleModule],
  controllers: [ProviderController],
  providers: [ProviderService],
})
export class ProviderModule {}
