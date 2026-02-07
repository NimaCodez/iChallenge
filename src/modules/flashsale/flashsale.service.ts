import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PurchaseDTO } from './dtos/purchase.dto';
import { User } from '../user/user.entity';
import { FlashSalePurchase } from './entities/flashsale-purchase.entity';
import { FlashSaleCampaign } from './entities/flashsale-campaign.entity';

export enum FlashSaleError {
  WALLET_NOT_ENOUGH = 'WALLET_NOT_ENOUGH',
  STOCK_FULL = 'STOCK_FULL',
  ALREADY_PURCHASED = 'ALREADY_PURCHASED',
  CAMPAIGN_EXPIRED = 'CAMPAIGN_EXPIRED',
  CAMPAIGN_NOT_FOUND = 'CAMPAIGN_NOT_FOUND',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
}

@Injectable()
export class FlashSaleService {
  constructor(
    @InjectRepository(FlashSaleCampaign)
    private fsRepo: Repository<FlashSaleCampaign>,

    @InjectRepository(FlashSalePurchase)
    private fspRepo: Repository<FlashSalePurchase>,

    private dataSource: DataSource,
  ) {}

  async checkCampaignExpiry(campaignExpiryTime: Date): Promise<boolean> {
    const now = new Date().getTime();
    const expiresAt = new Date(campaignExpiryTime).getTime();
    if (now > expiresAt) {
      throw new BadRequestException(FlashSaleError.CAMPAIGN_EXPIRED);
    }

    return true;
  }

  async purchase(purchaseDto: PurchaseDTO) {
    const { campaignId, userId } = purchaseDto;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const campaign = await queryRunner.manager.findOne(FlashSaleCampaign, {
        where: { id: campaignId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!campaign) throw new NotFoundException('Campaign Was not Found!');

      if (campaign.limitedStock <= 0) {
        throw new BadRequestException(FlashSaleError.STOCK_FULL);
      }

      await this.checkCampaignExpiry(campaign.expiresAt);

      const userHasPurchased = await queryRunner.manager.findOne(FlashSalePurchase, {
        where: {
          userId,
          campaignId,
        },
      });
      if (userHasPurchased) {
        throw new BadRequestException(FlashSaleError.ALREADY_PURCHASED);
      }

      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) {
        throw new NotFoundException(FlashSaleError.USER_NOT_FOUND);
      }

      if (user.walletBalance < campaign.discountedPrice) {
        throw new BadRequestException(FlashSaleError.WALLET_NOT_ENOUGH);
      }

      const newPurchase = queryRunner.manager.create(FlashSalePurchase, {
        campaignId,
        userId,
        pricePaid: campaign.discountedPrice,
        createdAt: new Date(),
      });

      await queryRunner.manager.save(newPurchase);

      const newUserBalance = user.walletBalance - campaign.discountedPrice;
      user.walletBalance = newUserBalance;
      await queryRunner.manager.save(user);

      campaign.limitedStock = campaign.limitedStock - 1;
      campaign.soldCount = campaign.soldCount + 1;
      await queryRunner.manager.save(campaign);

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Purchase successful',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
