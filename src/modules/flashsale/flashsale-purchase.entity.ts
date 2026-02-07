import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../user/user.entity';
import { FlashSaleCampaign } from './flashsale-campaign.entity';

@Entity({ name: 'flash_sale_purchase' })
export class FlashSalePurchase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  @JoinColumn()
  @OneToOne(() => User)
  userId: number;

  @Column({ unique: true })
  @JoinColumn()
  @OneToOne(() => FlashSaleCampaign)
  campaignId: number;

  @Column()
  pricePaid: number;

  @Column()
  createdAt: Date;
}
