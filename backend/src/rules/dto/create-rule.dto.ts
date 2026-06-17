import { IsString, IsOptional, IsArray, IsBoolean, IsNumber } from 'class-validator';

export class CreateRuleDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  conditions: Array<{ attribute: string; operator: string; value: any }>;

  @IsOptional()
  @IsString()
  conditionLogic?: string;

  @IsArray()
  variants: Array<{ id: string; name: string; content: string; offer: string; weight: number }>;

  @IsOptional()
  @IsBoolean()
  controlGroup?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsNumber()
  priority?: number;
}
