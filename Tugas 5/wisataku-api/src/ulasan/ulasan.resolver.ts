import { Resolver, Mutation, Args, Query, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Ulasan } from './entities/ulasan.entity';
import { CreateUlasanInput } from './dto/create-ulasan.input';
import { UlasanService } from './ulasan.service';
import { GqlAuthGuard } from '../auth/jwt-auth.guard';

@Resolver(() => Ulasan)
export class UlasanResolver {
  constructor(private readonly ulasanService: UlasanService) {}

  // Menulis ulasan memerlukan login (JWT), sesuai tabel rekap endpoint Bab 5
  @UseGuards(GqlAuthGuard)
  @Mutation(() => Ulasan, { name: 'tambahUlasan' })
  async tambahUlasan(@Args('input') input: CreateUlasanInput) {
    return this.ulasanService.create(input);
  }

  @Query(() => [Ulasan], { name: 'ulasanByDestinasi' })
  async ulasanByDestinasi(@Args('destinasiId', { type: () => Int }) destinasiId: number) {
    return this.ulasanService.findByDestinasi(destinasiId);
  }
}