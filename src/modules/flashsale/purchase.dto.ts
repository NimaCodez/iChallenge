import { IsNotEmpty, IsString } from 'class-validator';

export class PurchaseDTO {
  @IsString()
  @IsNotEmpty()
  campaignId: number;

  @IsString()
  @IsNotEmpty()
  userId: number;
}
