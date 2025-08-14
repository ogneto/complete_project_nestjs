import { Injectable } from '@nestjs/common';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';

@Injectable()
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(20)
  username: string;

  @IsEmail()
  @MinLength(10)
  @IsNotEmpty()
  user_email: string;

  @IsStrongPassword()
  @IsNotEmpty()
  @IsString()
  user_password: string;

  @IsEnum(RoutePoliciesEnum, { each: true })
  routePolicies: RoutePoliciesEnum[];
}
