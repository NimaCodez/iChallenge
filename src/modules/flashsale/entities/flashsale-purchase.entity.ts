import { User } from 'src/modules/user/user.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { FlashSaleCampaign } from './flashsale-campaign.entity';

@Entity({ name: 'flash_sale_purchase' })
@Unique(['userId', 'campaignId'])
export class FlashSalePurchase {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  @Index()
  userId: number;

  @ManyToOne(() => FlashSaleCampaign)
  @JoinColumn({ name: 'campaign_id' })
  campaign: FlashSaleCampaign;

  @Column({ name: 'campaign_id' })
  @Index()
  campaignId: number;

  @Column({ name: 'price_paid' })
  pricePaid: number;

  @Column({ name: 'created_at' })
  createdAt: Date;
}
