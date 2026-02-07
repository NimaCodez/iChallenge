import { User } from 'src/modules/user/user.entity';
import { Column, Entity, Index, JoinColumn, OneToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { FlashSaleCampaign } from './flashsale-campaign.entity';

@Entity({ name: 'flash_sale_purchase' })
@Unique(['userId', 'campaignId'])
export class FlashSalePurchase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  @OneToOne(() => User)
  @Index()
  userId: number;

  @Column({ name: 'campaign_id' })
  @Index()
  @OneToOne(() => FlashSaleCampaign)
  campaignId: number;

  @Column({ name: 'price_paid' })
  pricePaid: number;

  @Column({ name: 'created_at' })
  createdAt: Date;
}
