import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PokemonController } from './pokemon.controller';
import { PokemonService } from './pokemon.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [AuthModule, UserModule],
  controllers: [PokemonController],
  providers: [PokemonService],
  exports: [PokemonService],
})
export class PokemonModule {}
