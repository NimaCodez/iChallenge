import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { DbModule } from '../db/database.module';
import { FlashSaleModule } from '../flashsale/flashsale.module';

@Module({
  imports: [UserModule, DbModule, FlashSaleModule],
})
export class AppModule {}
