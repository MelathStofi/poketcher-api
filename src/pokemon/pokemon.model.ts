import { ApiProperty } from '@nestjs/swagger';

export class PokemonTypeSummary {
  @ApiProperty()
  name: string;

  @ApiProperty()
  url: string;
}

export class PokemonListItem {
  @ApiProperty()
  name: string;

  @ApiProperty()
  url: string;
}

export class PokemonTypeItem {
  @ApiProperty()
  slot: number;

  @ApiProperty({ type: PokemonTypeSummary })
  type: PokemonTypeSummary;
}

export class PokemonAbilitySummary {
  @ApiProperty()
  name: string;

  @ApiProperty()
  url: string;
}

export class PokemonAbilityItem {
  @ApiProperty({ type: PokemonAbilitySummary })
  ability: PokemonAbilitySummary;

  @ApiProperty()
  is_hidden: boolean;

  @ApiProperty()
  slot: number;
}

export class PokemonTypeResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: [PokemonListItem] })
  pokemons: PokemonListItem[];
}

export class PokemonDetailsResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: [PokemonTypeItem] })
  types: PokemonTypeItem[];

  @ApiProperty({ type: [PokemonAbilitySummary] })
  abilities: PokemonAbilitySummary[];

  @ApiProperty()
  height: number;

  @ApiProperty()
  weight: number;

  @ApiProperty()
  caught: boolean;
}

export class PokemonSearchResponse {
  @ApiProperty()
  query: string;

  @ApiProperty()
  count: number;

  @ApiProperty({ type: [PokemonListItem] })
  results: PokemonListItem[];
}

export class PokemonNamesResponse {
  @ApiProperty()
  count: number;

  @ApiProperty({ type: [PokemonListItem] })
  results: PokemonListItem[];
}

export class PokemonCatchResponse {
  @ApiProperty()
  pokemonId: number;

  @ApiProperty()
  caught: boolean;
}
