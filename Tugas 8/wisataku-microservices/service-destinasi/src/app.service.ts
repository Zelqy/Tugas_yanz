import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  ping() {
    return {
      service: 'service-destinasi',
      transport: 'TCP',
      status: 'ok',
      waktu: new Date().toISOString(),
    };
  }
}
