import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /** Dipakai endpoint GET /health pada Gateway untuk membuktikan jalur TCP hidup. */
  @MessagePattern('ping')
  ping() {
    return this.appService.ping();
  }
}
