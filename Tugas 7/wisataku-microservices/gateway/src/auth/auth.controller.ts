import { VERSION_NEUTRAL } from '@nestjs/common';
import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { sendTo } from '../common/microservice-client';
import { RESERVASI_SERVICE } from '../common/service-tokens';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

/** Data pengguna tinggal di service-reservasi; Gateway hanya meneruskan pesan. */
@ApiTags('Auth')
@Controller({ path: 'auth', version: ['1', VERSION_NEUTRAL] })
export class AuthController {
  constructor(@Inject(RESERVASI_SERVICE) private readonly penggunaClient: ClientProxy) {}

  @Post('register')
  @HttpCode(201)
  @ApiOperation({ summary: '[Publik] Registrasi pengguna -> pesan pengguna.register' })
  register(@Body() dto: RegisterDto) {
    return sendTo<{ id: number; nama: string; email: string; role: string }>(
      this.penggunaClient,
      'pengguna.register',
      dto,
    );
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: '[Publik] Login -> pesan pengguna.login (JWT diterbitkan service-reservasi)' })
  login(@Body() dto: LoginDto) {
    return sendTo<{ access_token: string; token_type: string; user: unknown }>(
      this.penggunaClient,
      'pengguna.login',
      dto,
    );
  }
}