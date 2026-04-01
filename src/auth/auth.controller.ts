import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { User } from '../entity/user.entity';
import { JwtAuthGuard } from './jwt.guard';
import { JwtPayload } from './jwt.model';
import { LoginResponse, LogoutResponse, RegisterResponse } from './auth.model';

type JwtRequest = Request & {
  user: JwtPayload;
};

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: User })
  @ApiResponse({ status: 201, description: 'Registration successful' })
  register(@Body() user: Partial<User>): Promise<RegisterResponse> {
    return this.authService.register(user);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user and set auth cookie' })
  @ApiBody({ type: User })
  @ApiResponse({ status: 201, description: 'Login successful' })
  async login(
    @Body() user: Pick<User, 'username' | 'password'>,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponse> {
    const loginResponse: LoginResponse = await this.authService.login(user);

    res.cookie('poketcher_token', loginResponse.poketcher_token, {
      path: '/',
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return loginResponse;
  }

  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('poketcher_token')
  @Post('logout')
  @ApiOperation({ summary: 'Logout current user and clear auth cookie' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(
    @Req() req: JwtRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LogoutResponse> {
    const logoutResponse: LogoutResponse = await this.authService.logout(
      req.user.userId,
    );

    res.clearCookie('poketcher_token', {
      path: '/',
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return logoutResponse;
  }
}
