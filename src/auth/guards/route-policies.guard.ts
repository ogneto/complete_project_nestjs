import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  REQUEST_TOKEN_PAYLOAD_KEY,
  ROUTE_POLICIY_KEY,
  USER_IN_PAYLOAD,
} from '../auth.consts';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class RoutePoliciesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  public async canActivate(context: ExecutionContext) {
    const policyRequiered = this.reflector.get(
      ROUTE_POLICIY_KEY,
      context.getHandler(),
    );

    if (!policyRequiered) {
      return true;
    }

    const request = await context.switchToHttp().getRequest();
    const tokenPayload = request[REQUEST_TOKEN_PAYLOAD_KEY];

    if (!tokenPayload) {
      throw new UnauthorizedException(
        `Access denied. Required policy: ${policyRequiered}`,
      );
    }

    const user: User = request[REQUEST_TOKEN_PAYLOAD_KEY][USER_IN_PAYLOAD];

    if (!user) {
      throw new UnauthorizedException(
        `Access denied. Required policy: ${policyRequiered}`,
      );
    }

    if (!user.routePolicies.includes(policyRequiered)) {
      throw new UnauthorizedException(
        `Access denied. Required policy: ${policyRequiered}`,
      );
    }

    return true;
  }
}
