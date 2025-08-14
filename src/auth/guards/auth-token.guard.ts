import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import jwtConfig from '../configs/jwt/jwt.config';
import { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { REQUEST_TOKEN_PAYLOAD_KEY, USER_IN_PAYLOAD } from '../auth.consts';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class AuthTokenGuard implements CanActivate {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfigurations: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
    private readonly userService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = this.excractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException(`You need to make login in!`);
    }

    try {
      const payload = await this.jwtService.verifyAsync(
        token,
        this.jwtConfigurations,
      );

      const user = await this.userService.findOneById(payload.sub);

      if (!user) {
        throw new UnauthorizedException(`Your credentials aren't valid.`);
      }

      payload[USER_IN_PAYLOAD] = user;
      request[REQUEST_TOKEN_PAYLOAD_KEY] = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }

  public excractTokenFromHeader(request: Request): undefined | string {
    const authorization = request.headers?.authorization;

    if (!authorization) {
      return;
    }

    return authorization.split(' ')[1];
  }
}
