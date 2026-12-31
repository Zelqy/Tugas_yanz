import {Controller, Get, Inject, Param, ParseIntPipe, Query} from '@nestjs/common';
import {ClientProxy} from '@nestjs/microservices';
import {ApiTags,ApiQuery,ApiOperation} from '@nestjs/swagger';
import {DESTINASI_SERVICE} from '../common/service-tokens';
import {sendTo} from '../common/microservice-client';
type Row={id:number; nama:string; hargaTiket:number};
export function prices({hargaTiket,...rest}:Row){
  return {...rest,hargaDewasa:hargaTiket,hargaAnak:Math.round(hargaTiket/2)};
}
@ApiTags('Destinasi v2')
@Controller({path:'destinasi',version:'2'})
export class DestinasiControllerV2 {
  constructor(@Inject(DESTINASI_SERVICE) private client:ClientProxy){}
  @Get()
  @ApiQuery({name:'kategori',required:false})
  @ApiOperation({summary:'Katalog v2: simulasi tarif anak 50%, bukan tarif transaksi'})
  async list(@Query('kategori') kategori?:string){
    const rows=await sendTo<Row[]>(this.client,'destinasi.findAll',{kategori});
    return rows.map(prices);
  }
  @Get(':id')
  async detail(@Param('id',ParseIntPipe) id:number){
    return prices(await sendTo<Row>(this.client,'destinasi.findOne',id));
  }
}
