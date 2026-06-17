import { IsOptional, IsNumber, IsString, IsArray } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsNumber()
  age?: number;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsArray()
  interests?: string[];

  @IsOptional()
  @IsArray()
  purchaseHistory?: Array<{ productId: string; category: string; amount: number; date: string }>;

  @IsOptional()
  @IsArray()
  browsingCategories?: string[];

  @IsOptional()
  @IsString()
  segment?: string;
}
