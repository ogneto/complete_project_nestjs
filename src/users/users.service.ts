import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './repository/user.repository';
import {
  UserDeleted,
  UserSafe,
  UserSafeCreated,
  UserSafeUpdated,
} from 'src/commons/interfaces/interfaces';
import { HashingService } from 'src/auth/hashing/hashing.service';
import { User } from './entities/user.entity';
import { AuthService } from 'src/auth/auth.service';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly hashingService: HashingService,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
  ) {}

  noData(): never {
    throw new NotFoundException(`There are no active users in the database.`);
  }

  notFound(): never {
    throw new NotFoundException(`I couldn't find this user in the database.`);
  }

  noUuid(id: string): never {
    throw new BadRequestException(`'${id}' isn't a valid id in this database.`);
  }

  doubleUsername(): never {
    throw new ConflictException(`This username already exists in the datbase.`);
  }

  doubleEmail(): never {
    throw new ConflictException(`This email already exists in the database.`);
  }

  noNewEmail(email: string): never {
    throw new ConflictException(
      `The new email: (${email}) is the same as the current email.`,
    );
  }

  noNewPassword(): never {
    throw new ConflictException(
      `The new password is the same as the current password.`,
    );
  }

  noNewUsername(username: string): never {
    throw new ConflictException(
      `The new username: (${username}) is the same as the current username.`,
    );
  }

  validateSelfAction(): never {
    throw new UnauthorizedException(
      `You can only update or delete your own account.`,
    );
  }

  public async create(createUserDto: CreateUserDto): Promise<UserSafeCreated> {
    try {
      const password = await this.hashingService.hash(
        createUserDto.user_password,
      );

      const newUser = {
        user_email: createUserDto.user_email,
        user_password: password,
        username: createUserDto.username,
        routePolicies: createUserDto.routePolicies,
      };

      await this.userRepository.save(newUser);

      return {
        message: 'This user was created!',
        user_email: createUserDto.user_email,
        username: createUserDto.username,
      };
    } catch (error) {
      const errorDetail = error.detail;

      if (errorDetail.includes('username')) {
        this.doubleUsername();
      }

      if (errorDetail.includes('email')) {
        this.doubleEmail();
      }
      throw error;
    }
  }

  public async findAll(): Promise<UserSafe[]> {
    const allUsers = await this.userRepository.find({
      where: { active: true },
    });

    if (allUsers.length === 0) {
      this.noData();
    }

    return allUsers.map((user) => ({
      user_id: user.id,
      username: user.username,
      user_email: user.user_email,
    }));
  }

  public async findOne(id: string): Promise<UserSafe> {
    try {
      const activeUsers = await this.findAll();

      if (activeUsers.length === 0) {
        this.noData();
      }

      const user = await this.userRepository.findOneBy({
        id,
        active: true,
      });

      if (!user) {
        this.notFound();
      }

      return {
        user_id: user.id,
        username: user.username,
        user_email: user.user_email,
      };
    } catch (error) {
      if (error.code === '22P02') {
        this.noUuid(id);
      }
      throw error;
    }
  }

  public async update(
    id: string,
    updateUserDto: UpdateUserDto,
    tokenPayloadDto: TokenPayloadDto,
  ): Promise<UserSafeUpdated> {
    try {
      const user = await this.userRepository.findOneBy({ id, active: true });

      if (!user) {
        this.notFound();
      }

      if (tokenPayloadDto.sub != user.id) {
        this.validateSelfAction();
      }

      if (
        updateUserDto.user_email &&
        user.user_email === updateUserDto.user_email
      ) {
        this.noNewEmail(updateUserDto.user_email);
      }

      if (updateUserDto.user_password) {
        const isPasswordSame = await this.hashingService.compare(
          updateUserDto.user_password,
          user.user_password,
        );

        if (isPasswordSame) {
          this.noNewPassword();
        }
      }

      if (updateUserDto.username && user.username === updateUserDto.username) {
        this.noNewUsername(updateUserDto.username);
      }

      if (updateUserDto.user_email) {
        user.user_email = updateUserDto.user_email;
      }

      if (updateUserDto.user_password) {
        user.user_password = await this.hashingService.hash(
          updateUserDto.user_password,
        );
      }

      if (updateUserDto.username) {
        user.username = updateUserDto.username;
      }

      await this.userRepository.save(user);

      return {
        message: 'This user was updated',
        user_id: user.id,
        username: user.username,
        user_email: user.user_email,
      };
    } catch (error) {
      if (error.code === '22P02') {
        this.noUuid(id);
      }
      const errorDetail = error.detail;

      if (errorDetail && errorDetail.includes('username')) {
        this.doubleUsername();
      }

      if (errorDetail && errorDetail.includes('email')) {
        this.doubleEmail();
      }

      throw error;
    }
  }

  public async remove(
    id: string,
    tokenPaylodDto: TokenPayloadDto,
  ): Promise<UserDeleted> {
    try {
      const user = await this.userRepository.findOneBy({ id, active: true });

      if (!user) {
        this.notFound();
      }

      if (tokenPaylodDto.sub != user.id) {
        this.validateSelfAction();
      }

      await this.userRepository.softRemove(user);

      return {
        message: 'This user was deleted.',
        user_id: user.id,
      };
    } catch (error) {
      if (error.code === '22P02') {
        this.noUuid(id);
      }
      throw error;
    }
  }
  public async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOneBy({
      user_email: email,
      active: true,
    });

    if (!user) {
      this.authService.invalidLogin();
    }

    return user;
  }

  public async findOneById(id: string): Promise<User | null> {
    const user = await this.userRepository.findOneBy({
      id: id,
      active: true,
    });

    return user;
  }
}
