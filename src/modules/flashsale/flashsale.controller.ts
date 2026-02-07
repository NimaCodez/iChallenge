import { Controller, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { FlashSaleService } from './flashsale.service';
import { PurchaseDTO } from './dtos/purchase.dto';

@Controller('flash-sale')
export class FlashSaleController {
  constructor(private FSPService: FlashSaleService) {}

  @Post(':campaignId/purchase')
  @UseGuards(AuthGuard)
  async purchase(@Param('campaignId', ParseIntPipe) campaignId: number, @Req() req: any) {
    const data: PurchaseDTO = {
      campaignId,
      userId: req.user.id,
    };

    return await this.FSPService.purchase(data);
  }
}
