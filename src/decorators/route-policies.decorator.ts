import { SetMetadata } from '@nestjs/common';
import { ROUTE_POLICIY_KEY } from 'src/auth/auth.consts';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';

export const SetRoutePolicies = (policy: RoutePoliciesEnum) => {
  return SetMetadata(ROUTE_POLICIY_KEY, policy);
};
