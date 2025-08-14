import { IsString } from 'class-validator';

export class RefreshTokenPayloadDto {
  @IsString()
  refreshToken: string;
}
