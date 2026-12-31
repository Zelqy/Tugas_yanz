import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { PenggunaService } from './pengguna.service';

@Controller()
export class PenggunaController {
  constructor(private readonly penggunaService: PenggunaService) {}

  @MessagePattern('pengguna.register')
  register(@Payload() dto: RegisterDto) {
    return this.penggunaService.register(dto);
  }

  @MessagePattern('pengguna.login')
  login(@Payload() dto: LoginDto) {
    return this.penggunaService.login(dto);
  }

  @MessagePattern('pengguna.findById')
  findById(@Payload() id: number) {
    return this.penggunaService.findById(Number(id));
  }
}
