import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { JwtPayload } from '../auth/jwt.model';
import { User } from '../entity/user.entity';
import { UserService } from '../user/user.service';
import { PokemonService } from './pokemon.service';
import {
  PokemonCatchResponse,
  PokemonDetailsResponse,
  PokemonListItem,
  PokemonNamesResponse,
  PokemonSearchResponse,
  PokemonTypeResponse,
} from './pokemon.model';

type JwtRequest = Request & {
  user: JwtPayload;
};

@ApiTags('pokemon')
@UseGuards(JwtAuthGuard)
@ApiCookieAuth('poketcher_token')
@Controller('pokemon')
export class PokemonController {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly userService: UserService,
  ) {}

  @Get('types')
  @ApiOperation({ summary: 'Fetch all Pokémon types' })
  @ApiOkResponse({ type: [PokemonListItem] })
  fetchPokemonTypes(): Promise<PokemonListItem[]> {
    return this.pokemonService.fetchPokemonTypes();
  }

  @Get('types/:typeName')
  @ApiOperation({ summary: 'Fetch Pokémon by type' })
  @ApiOkResponse({ type: PokemonTypeResponse })
  fetchPokemonsByType(
    @Param('typeName') typeName: string,
  ): Promise<PokemonTypeResponse> {
    return this.pokemonService.fetchPokemonsByType(typeName);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search Pokémon by query' })
  @ApiOkResponse({ type: PokemonSearchResponse })
  searchPokemons(@Query('q') query: string): Promise<PokemonSearchResponse> {
    return this.pokemonService.searchPokemons(query);
  }

  @Get('names')
  @ApiOperation({ summary: 'Fetch all Pokémon names' })
  @ApiOkResponse({ type: PokemonNamesResponse })
  fetchAllPokemonNames(): Promise<PokemonNamesResponse> {
    return this.pokemonService.fetchAllPokemonNames();
  }

  @Get('caught')
  @ApiOperation({ summary: 'Fetch caught Pokémon of the current user' })
  @ApiOkResponse({ type: [PokemonDetailsResponse] })
  async fetchCaughtPokemons(
    @Req() req: JwtRequest,
  ): Promise<PokemonDetailsResponse[]> {
    const user: User | null = await this.userService.findOneById(
      req.user.userId,
    );

    if (
      !user ||
      !user.caughtPokemonIdArray ||
      user.caughtPokemonIdArray.length === 0
    ) {
      return [];
    }

    return Promise.all(
      user.caughtPokemonIdArray.map((pokemonId: string) =>
        this.pokemonService.fetchPokemonDetails(pokemonId, true),
      ),
    );
  }

  @Get(':nameOrId')
  @ApiOperation({ summary: 'Fetch Pokémon details' })
  @ApiOkResponse({ type: PokemonDetailsResponse })
  async fetchPokemonDetails(
    @Param('nameOrId') nameOrId: string,
    @Req() req: JwtRequest,
  ): Promise<PokemonDetailsResponse> {
    const user: User | null = await this.userService.findOneById(
      req.user.userId,
    );
    const pokemonId: number =
      await this.pokemonService.resolvePokemonId(nameOrId);
    const caught: boolean = user
      ? (user.caughtPokemonIdArray ?? []).includes(String(pokemonId))
      : false;

    return this.pokemonService.fetchPokemonDetails(nameOrId, caught);
  }

  @Post('catch/:nameOrId')
  @ApiOperation({ summary: 'Catch a Pokémon' })
  @ApiOkResponse({ type: PokemonCatchResponse })
  async catchPokemon(
    @Req() req: JwtRequest,
    @Param('nameOrId') nameOrId: string,
  ): Promise<PokemonCatchResponse> {
    const pokemonCatchResponse: PokemonCatchResponse =
      await this.pokemonService.catchPokemon(nameOrId);

    const user: User | null = await this.userService.findOneById(
      req.user.userId,
    );

    if (user) {
      const pokemonIdAsString: string = String(pokemonCatchResponse.pokemonId);
      const currentArray: string[] = user.caughtPokemonIdArray ?? [];

      if (!currentArray.includes(pokemonIdAsString)) {
        user.caughtPokemonIdArray = [...currentArray, pokemonIdAsString];
        await this.userService.save(user);
      }
    }

    return pokemonCatchResponse;
  }

  @Post('release/:nameOrId')
  @ApiOperation({ summary: 'Release a Pokémon' })
  @ApiOkResponse({ type: PokemonCatchResponse })
  async releasePokemon(
    @Req() req: JwtRequest,
    @Param('nameOrId') nameOrId: string,
  ): Promise<PokemonCatchResponse> {
    const pokemonReleaseResponse: PokemonCatchResponse =
      await this.pokemonService.releasePokemon(nameOrId);

    const user: User | null = await this.userService.findOneById(
      req.user.userId,
    );

    if (user) {
      const pokemonIdAsString: string = String(
        pokemonReleaseResponse.pokemonId,
      );
      const currentArray: string[] = user.caughtPokemonIdArray ?? [];

      user.caughtPokemonIdArray = currentArray.filter(
        (pokemonId: string) => pokemonId !== pokemonIdAsString,
      );
      await this.userService.save(user);
    }

    return pokemonReleaseResponse;
  }
}
