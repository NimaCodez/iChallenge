import { IsNotEmpty, IsNumber } from 'class-validator';

export class PurchaseDTO {
  @IsNumber()
  @IsNotEmpty()
  campaignId: number;

  @IsNumber()
  @IsNotEmpty()
  userId: number;
}
