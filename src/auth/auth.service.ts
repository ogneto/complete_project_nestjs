import {
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserLoginDto } from './dto/user-login.dto';
import { HashingService } from './hashing/hashing.service';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import jwtConfig from './configs/jwt/jwt.config';
import { ConfigType } from '@nestjs/config';
import { User } from 'src/users/entities/user.entity';
import { RefreshTokenPayloadDto } from './dto/refresh-token-payload.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    @Inject(forwardRef(() => UsersService))
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfigurations: ConfigType<typeof jwtConfig>,
  ) {}

  invalidLogin(): never {
    throw new UnauthorizedException(
      `Your login informations are incorrect. Please check it and try again.`,
    );
  }

  public async userLogin(userLoginDto: UserLoginDto) {
    const user = await this.userService.findOneByEmail(userLoginDto.email);

    const isPasswordValid = await this.hashingService.compare(
      userLoginDto.password,
      user.user_password,
    );

    if (!isPasswordValid) {
      this.invalidLogin();
    }

    return this.generateTokens(user);
  }

  private async generateTokens(user: User) {
    const accesToken = await this.asyncSign(
      user.id,
      this.jwtConfigurations.expiresIn,
    );

    const refreshToken = await this.asyncSign(
      user.id,
      this.jwtConfigurations.expiresInRefesh,
    );

    return {
      accesToken,
      refreshToken,
    };
  }

  private async asyncSign(sub: string, expiresIn: number) {
    return await this.jwtService.signAsync(
      {
        sub,
      },
      {
        secret: this.jwtConfigurations.secret,
        issuer: this.jwtConfigurations.issuer,
        audience: this.jwtConfigurations.audience,
        expiresIn,
      },
    );
  }

  public async refreshToken(refreshTokenPayloadDto: RefreshTokenPayloadDto) {
    try {
      const { sub } = await this.jwtService.verifyAsync(
        refreshTokenPayloadDto.refreshToken,
        this.jwtConfigurations,
      );

      const user = await this.userService.findOneById(sub);

      if (!user) {
        this.invalidLogin();
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }
}
