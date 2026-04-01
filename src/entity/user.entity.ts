import { ApiProperty } from '@nestjs/swagger';
import { Entity, Column } from 'typeorm';
import { BaseModelEntity } from './base-model.entity';

@Entity()
export class User extends BaseModelEntity {
  @ApiProperty()
  @Column({ unique: true })
  username: string;

  @ApiProperty()
  @Column()
  password: string;

  @ApiProperty()
  @Column({ default: false })
  isAdmin: boolean;

  @ApiProperty({ required: false, nullable: true })
  @Column({ nullable: true })
  email?: string;

  @ApiProperty()
  @Column({ default: 0 })
  tokenVersion: number;

  @ApiProperty({
    type: [String],
    required: false,
    nullable: true,
  })
  @Column('simple-array', { nullable: true })
  caughtPokemonIdArray: string[];
}
