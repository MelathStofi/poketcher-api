import { InternalServerErrorException } from '@nestjs/common';
import { PokemonService } from './pokemon.service';

describe('PokemonService', () => {
  let pokemonService: PokemonService;

  beforeEach(() => {
    pokemonService = new PokemonService();
    jest.restoreAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchPokemonTypes', () => {
    it('should filter out unknown and shadow types', async () => {
      const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            results: [
              { name: 'fire', url: 'url1' },
              { name: 'unknown', url: 'url2' },
              { name: 'shadow', url: 'url3' },
              { name: 'water', url: 'url4' },
            ],
          }),
      } as Response);

      const result = await pokemonService.fetchPokemonTypes();

      expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/type');
      expect(result).toEqual([
        { name: 'fire', url: 'url1' },
        { name: 'water', url: 'url4' },
      ]);
    });
  });

  describe('fetchPokemonsByType', () => {
    it('should map pokemons from response', async () => {
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 10,
            name: 'fire',
            pokemon: [
              { slot: 1, pokemon: { name: 'charmander', url: 'u1' } },
              { slot: 2, pokemon: { name: 'vulpix', url: 'u2' } },
            ],
          }),
      } as Response);

      const result = await pokemonService.fetchPokemonsByType('fire');

      expect(result).toEqual({
        id: 10,
        name: 'fire',
        pokemons: [
          { name: 'charmander', url: 'u1' },
          { name: 'vulpix', url: 'u2' },
        ],
      });
    });
  });

  describe('resolvePokemonId', () => {
    it('should return pokemon id', async () => {
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 25,
            name: 'pikachu',
            types: [],
            abilities: [],
            height: 4,
            weight: 60,
          }),
      } as Response);

      const result = await pokemonService.resolvePokemonId('pikachu');

      expect(result).toBe(25);
    });
  });

  describe('fetchPokemonDetails', () => {
    it('should map details and hide hidden abilities', async () => {
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 25,
            name: 'pikachu',
            types: [{ slot: 1, type: { name: 'electric', url: 'type-url' } }],
            abilities: [
              {
                ability: { name: 'static', url: 'a1' },
                is_hidden: false,
                slot: 1,
              },
              {
                ability: { name: 'lightning-rod', url: 'a2' },
                is_hidden: true,
                slot: 3,
              },
            ],
            height: 4,
            weight: 60,
          }),
      } as Response);

      const result = await pokemonService.fetchPokemonDetails('pikachu', true);

      expect(result).toEqual({
        id: 25,
        name: 'pikachu',
        types: [{ slot: 1, type: { name: 'electric', url: 'type-url' } }],
        abilities: [{ name: 'static', url: 'a1' }],
        height: 4,
        weight: 60,
        caught: true,
      });
    });
  });

  describe('catchPokemon', () => {
    it('should return caught true with pokemon id', async () => {
      jest.spyOn(pokemonService, 'resolvePokemonId').mockResolvedValue(7);

      const result = await pokemonService.catchPokemon('squirtle');

      expect(result).toEqual({
        pokemonId: 7,
        caught: true,
      });
    });
  });

  describe('releasePokemon', () => {
    it('should return caught false with pokemon id', async () => {
      jest.spyOn(pokemonService, 'resolvePokemonId').mockResolvedValue(7);

      const result = await pokemonService.releasePokemon('squirtle');

      expect(result).toEqual({
        pokemonId: 7,
        caught: false,
      });
    });
  });

  describe('fetchAllPokemonNames', () => {
    it('should fetch and cache names', async () => {
      jest.spyOn(Date, 'now').mockReturnValue(1000);
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            count: 2,
            results: [
              { name: 'pikachu', url: 'u1' },
              { name: 'bulbasaur', url: 'u2' },
            ],
          }),
      } as Response);

      const result = await pokemonService.fetchAllPokemonNames();

      expect(result).toEqual({
        count: 2,
        results: [
          { name: 'pikachu', url: 'u1' },
          { name: 'bulbasaur', url: 'u2' },
        ],
      });
    });

    it('should return cached data if valid', async () => {
      jest.spyOn(Date, 'now').mockReturnValue(1000);
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            count: 1,
            results: [{ name: 'pikachu', url: 'u1' }],
          }),
      } as Response);

      await pokemonService.fetchAllPokemonNames();

      const secondResult = await pokemonService.fetchAllPokemonNames();

      expect(secondResult).toEqual({
        count: 1,
        results: [{ name: 'pikachu', url: 'u1' }],
      });
    });
  });

  describe('searchPokemons', () => {
    it('should return empty results for empty query', async () => {
      const result = await pokemonService.searchPokemons('   ');

      expect(result).toEqual({
        query: '   ',
        count: 0,
        results: [],
      });
    });

    it('should search filtered pokemons', async () => {
      jest.spyOn(pokemonService, 'fetchAllPokemonNames').mockResolvedValue({
        count: 3,
        results: [
          { name: 'pikachu', url: 'u1' },
          { name: 'pidgey', url: 'u2' },
          { name: 'bulbasaur', url: 'u3' },
        ],
      });

      const result = await pokemonService.searchPokemons('pi');

      expect(result).toEqual({
        query: 'pi',
        count: 2,
        results: [
          { name: 'pikachu', url: 'u1' },
          { name: 'pidgey', url: 'u2' },
        ],
      });
    });
  });

  describe('fetchJson', () => {
    it('should throw InternalServerErrorException on failed response', async () => {
      jest.spyOn(global, 'fetch').mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({}),
      } as Response);

      await expect(pokemonService.resolvePokemonId('pikachu')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});
