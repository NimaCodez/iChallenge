import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlashSaleController } from './flashsale.controller';
import { FlashSaleService } from './flashsale.service';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';
import { FlashSaleCampaign } from './entities/flashsale-campaign.entity';
import { FlashSalePurchase } from './entities/flashsale-purchase.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FlashSaleCampaign, FlashSalePurchase, User])],
  controllers: [FlashSaleController],
  providers: [FlashSaleService, UserService],
  exports: [FlashSaleService],
})
export class FlashSaleModule {}
