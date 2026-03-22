import { IsOptional, IsString, IsNumber, IsArray } from 'class-validator';

export class UpdateWorkerDto {
  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  city?: string;
}

export class AddWorkerServiceDto {
  @IsString()
  serviceId: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsString()
  priceUnit?: string;
}
