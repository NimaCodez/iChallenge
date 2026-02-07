import { Module } from '@nestjs/common';
import { DbModule } from '../db/database.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlashSaleCampaign } from './flashsale-campaign.entity';
import { FlashSalePurchase } from './flashsale-purchase.entity';
import { FlashSaleController } from './flashsale.controller';
import { FlashSaleService } from './flashsale.service';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FlashSaleCampaign, FlashSalePurchase, User])],
  controllers: [FlashSaleController],
  providers: [FlashSaleService, UserService],
})
export class FlashSaleModule {}
