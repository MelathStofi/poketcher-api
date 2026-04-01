import { ApiProperty } from '@nestjs/swagger';

export class UserResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  username: string;

  @ApiProperty({ required: false, nullable: true })
  email?: string;
}

export class RegisterResponse {
  @ApiProperty()
  message: string;

  @ApiProperty({ type: UserResponse })
  user: UserResponse;
}

export class LoginResponse {
  @ApiProperty()
  poketcher_token: string;

  @ApiProperty({ type: UserResponse })
  user: UserResponse;
}

export class LogoutResponse {
  @ApiProperty()
  message: string;
}
