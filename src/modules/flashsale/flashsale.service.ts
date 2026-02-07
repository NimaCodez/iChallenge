import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FlashSaleCampaign } from './flashsale-campaign.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { FlashSalePurchase } from './flashsale-purchase.entity';
import { PurchaseDTO } from './purchase.dto';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';

@Injectable()
export class FlashSaleService {
  constructor(
    @InjectRepository(FlashSaleCampaign)
    private fsRepo: Repository<FlashSaleCampaign>,

    @InjectRepository(FlashSalePurchase)
    private fspRepo: Repository<FlashSalePurchase>,

    @InjectRepository(User) private userRepo: Repository<User>,
    private userService: UserService,
    private dataSource: DataSource,
  ) {}

  async checkCampaignStock(cid: number) {
    const campaign = await this.fsRepo.findOne({
      where: {
        id: cid,
      },
    });

    if (!campaign) throw new NotFoundException('Campaign Not Found!');
    if (!campaign.limitedStock) throw new BadRequestException('STOCK_FULL');
    return campaign.limitedStock;
  }

  async userHasBoughtBefore(cid: number, userId: number) {
    const userHasBought = await this.fspRepo.findOne({
      where: {
        // TODO: and
        userId,
      },
    });

    if (!userHasBought) return true;
    else throw new BadRequestException('ALREADY_PURCHASED');
  }

  async checkCampaignExpiry(cid: number) {
    const campaign = await this.fsRepo.findOne({
      where: {
        id: cid,
      },
    });

    if (new Date().getTime() > new Date(campaign!.expiresAt).getTime())
      throw new BadRequestException('CAMPAIGN_EXPIRED');
    else return true;
  }

  async checkPurchaseCriteria(purchaseDto: PurchaseDTO) {
    const { campaignId, userId } = purchaseDto;
    await this.checkCampaignStock(campaignId);
    await this.checkCampaignExpiry(campaignId);
    await this.userService.checkUserBalance(userId);
    await this.userHasBoughtBefore(campaignId, userId);
  }

  async purchase(purchaseDto: PurchaseDTO) {
    await this.checkPurchaseCriteria(purchaseDto);
    const { campaignId, userId } = purchaseDto;

    const campaign = await this.fsRepo.findOne({
      where: {
        id: campaignId,
      },
    });

    const newPurchase: Partial<FlashSalePurchase> = {
      campaignId,
      userId,
      // campaign existence has been checked in purchase criteria
      pricePaid: campaign!.discountedPrice,
      createdAt: new Date(),
    };

    // Move to user service
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) throw new NotFoundException('User Not found');
    user.walletBalance = user.walletBalance - campaign!.discountedPrice;

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.save(newPurchase);
      await queryRunner.manager.save(user);
      await queryRunner.commitTransaction();
      return {
        success: true,
        message: 'Purchase successful',
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
    } finally {
      await queryRunner.release();
    }
  }
}
