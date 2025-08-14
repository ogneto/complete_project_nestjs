import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/commons/base.repository';
import { User } from '../entities/user.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(datasource: DataSource) {
    super(User, datasource.createEntityManager());
  }
}
