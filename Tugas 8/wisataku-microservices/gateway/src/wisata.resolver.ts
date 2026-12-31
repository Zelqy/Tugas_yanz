import { ExecutionContext, Inject, Injectable, UseGuards } from '@nestjs/common';
import { Args, Context, GqlExecutionContext, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { ClientProxy } from '@nestjs/microservices';
import { GraphQLError } from 'graphql';
import { DESTINASI_SERVICE } from './common/service-tokens';
import { sendTo } from './common/microservice-client';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

export const schema = `
 type Destinasi { id: Int!, nama: String!, kategori: String!, lokasi: String, hargaTiket: Float!, ratingRata: Float!, ulasan: [Ulasan!]!, fasilitas: [Fasilitas!]! }
 type Ulasan { id: Int!, destinasiId: Int!, rating: Int!, komentar: String! }
 type Fasilitas { id: Int!, destinasiId: Int!, namaFasilitas: String! }
 input CreateUlasanInput { destinasiId: Int!, rating: Int!, komentar: String! }
 type Query { destinasi(id: Int!): Destinasi!, cariDestinasi(kategori: String): [Destinasi!]!, ulasanByDestinasi(destinasiId: Int!): [Ulasan!]! }
 type Mutation { tambahUlasan(input: CreateUlasanInput!): Ulasan! }
`;
@Injectable()
class GraphGuard extends JwtAuthGuard {
  getRequest(ctx:ExecutionContext){return GqlExecutionContext.create(ctx).getContext().req;}
  async canActivate(ctx:ExecutionContext){
    try { return await super.canActivate(ctx) as boolean; }
    catch { throw new GraphQLError('Login diperlukan',{extensions:{code:'UNAUTHENTICATED'}}); }
  }
}
@Resolver('Destinasi')
export class WisataResolver {
  constructor(@Inject(DESTINASI_SERVICE) private client:ClientProxy){}
  @Query('destinasi') one(@Args('id') id:number){return sendTo(this.client,'destinasi.findOne',id);}
  @Query('cariDestinasi') search(@Args('kategori') kategori?:string){return sendTo(this.client,'destinasi.findAll',{kategori});}
  @Query('ulasanByDestinasi') reviews(@Args('destinasiId') id:number){return sendTo(this.client,'ulasan.findByDestinasi',id);}
  @ResolveField('ulasan') recent(@Parent() d:{id:number}){return sendTo(this.client,'ulasan.findTerbaru',{destinasiId:d.id,take:3});}
  @ResolveField('fasilitas') amenities(@Parent() d:{id:number}){return sendTo(this.client,'fasilitas.findByDestinasi',d.id);}
  @UseGuards(GraphGuard)
  @Mutation('tambahUlasan') add(@Args('input') input:{destinasiId:number;rating:number;komentar:string}){
    if(input.rating<1||input.rating>5||!input.komentar.trim()||input.komentar.length>191||input.destinasiId<1)throw new GraphQLError('Ulasan tidak valid',{extensions:{code:'BAD_USER_INPUT'}});
    return sendTo(this.client,'ulasan.create',{...input,komentar:input.komentar.trim()});
  }
}
