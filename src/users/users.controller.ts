import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { TokenPayloadParam } from 'src/auth/param/token-payload.pram';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import { AuthTokenGuard } from 'src/auth/guards/auth-token.guard';
import { RoutePoliciesGuard } from 'src/auth/guards/route-policies.guard';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';
import { SetRoutePolicies } from 'src/decorators/route-policies.decorator';

@UseGuards(AuthTokenGuard, RoutePoliciesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @SetRoutePolicies(RoutePoliciesEnum.createUser)
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @SetRoutePolicies(RoutePoliciesEnum.findAllUsers)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @SetRoutePolicies(RoutePoliciesEnum.findOneUser)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @SetRoutePolicies(RoutePoliciesEnum.updateUser)
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @TokenPayloadParam() tokenPayloadDto: TokenPayloadDto,
  ) {
    return this.usersService.update(id, updateUserDto, tokenPayloadDto);
  }

  @Delete(':id')
  @SetRoutePolicies(RoutePoliciesEnum.deleteUser)
  remove(
    @Param('id') id: string,
    @TokenPayloadParam() tokenPaylodDto: TokenPayloadDto,
  ) {
    return this.usersService.remove(id, tokenPaylodDto);
  }
}
