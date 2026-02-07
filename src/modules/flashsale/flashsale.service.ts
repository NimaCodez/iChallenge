import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PurchaseDTO } from './dtos/purchase.dto';
import { UserService } from '../user/user.service';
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

    private userService: UserService,
    private dataSource: DataSource,
  ) {}

  async checkCampaignExpiry(campaignId: number): Promise<FlashSaleCampaign> {
    const campaign = await this.fsRepo.findOne({
      where: {
        id: campaignId,
      },
    });

    if (!campaign) {
      throw new NotFoundException(FlashSaleError.CAMPAIGN_NOT_FOUND);
    }

    const now = new Date().getTime();
    const expiresAt = new Date(campaign.expiresAt).getTime();
    if (now > expiresAt) {
      throw new BadRequestException(FlashSaleError.CAMPAIGN_EXPIRED);
    }

    return campaign;
  }

  async checkUserHasNotPurchased(campaignId: number, userId: number): Promise<boolean> {
    const existingPurchase = await this.fspRepo.findOne({
      where: {
        campaignId,
        userId,
      },
    });

    if (existingPurchase) {
      throw new BadRequestException(FlashSaleError.ALREADY_PURCHASED);
    }

    return true;
  }

  async checkPurchaseCriteria(purchaseDto: PurchaseDTO) {
    const { campaignId, userId } = purchaseDto;
    await this.checkCampaignExpiry(campaignId);
    await this.checkUserHasNotPurchased(campaignId, userId);
  }

  async purchase(purchaseDto: PurchaseDTO) {
    await this.checkPurchaseCriteria(purchaseDto);
    const { campaignId, userId } = purchaseDto;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const campaign = await queryRunner.manager.findOne(FlashSaleCampaign, {
        where: { id: campaignId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!campaign || campaign.limitedStock <= 0) {
        throw new BadRequestException(FlashSaleError.STOCK_FULL);
      }

      await this.userService.checkUserBalance(userId, campaign.discountedPrice);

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

      await this.userService.lowerBalance(userId, campaign.discountedPrice);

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
