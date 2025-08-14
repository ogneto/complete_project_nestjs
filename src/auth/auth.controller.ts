import { Body, Controller, Post } from '@nestjs/common';
import { UserLoginDto } from './dto/user-login.dto';
import { AuthService } from './auth.service';
import { RefreshTokenPayloadDto } from './dto/refresh-token-payload.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  userLogin(@Body() userLoginDto: UserLoginDto) {
    return this.authService.userLogin(userLoginDto);
  }

  @Post('refresh')
  refreshToken(@Body() refreshTokenPayloadDto: RefreshTokenPayloadDto) {
    return this.authService.refreshToken(refreshTokenPayloadDto);
  }
}
