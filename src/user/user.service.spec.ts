import { UserService } from './user.service';
import { User } from '../entity/user.entity';

describe('UserService', () => {
  let userService: UserService;

  const userRepositoryMock = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(() => {
    userService = new UserService(userRepositoryMock as never);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return non-deleted users', async () => {
      const users: User[] = [
        {
          id: 1,
          username: 'ash',
          password: 'hashed',
          isAdmin: false,
          email: 'ash@test.com',
          tokenVersion: 0,
          caughtPokemonIdArray: [],
          deleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as User,
      ];

      userRepositoryMock.find.mockResolvedValue(users);

      const result = await userService.findAll();

      expect(userRepositoryMock.find).toHaveBeenCalledWith({
        where: { deleted: false },
      });
      expect(result).toEqual(users);
    });
  });

  describe('findOneById', () => {
    it('should find a user by id', async () => {
      const user: User = {
        id: 1,
        username: 'ash',
        password: 'hashed',
        isAdmin: false,
        email: 'ash@test.com',
        tokenVersion: 0,
        caughtPokemonIdArray: [],
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      userRepositoryMock.findOneBy.mockResolvedValue(user);

      const result = await userService.findOneById(1);

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(user);
    });
  });

  describe('findOneByUsername', () => {
    it('should find a user by username with deleted false', async () => {
      const user: User = {
        id: 1,
        username: 'ash',
        password: 'hashed',
        isAdmin: false,
        email: 'ash@test.com',
        tokenVersion: 0,
        caughtPokemonIdArray: [],
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      userRepositoryMock.findOneBy.mockResolvedValue(user);

      const result = await userService.findOneByUsername('ash');

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
        username: 'ash',
        deleted: false,
      });
      expect(result).toEqual(user);
    });
  });

  describe('create', () => {
    it('should create and save a user', async () => {
      const createdUser: User = {
        id: 1,
        username: 'misty',
        password: 'hashed',
        isAdmin: false,
        email: 'misty@test.com',
        tokenVersion: 0,
        caughtPokemonIdArray: [],
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      userRepositoryMock.create.mockReturnValue(createdUser);
      userRepositoryMock.save.mockResolvedValue(createdUser);

      const result = await userService.create({
        username: 'misty',
        password: 'hashed',
      });

      expect(userRepositoryMock.create).toHaveBeenCalledWith({
        username: 'misty',
        password: 'hashed',
      });
      expect(userRepositoryMock.save).toHaveBeenCalledWith(createdUser);
      expect(result).toEqual(createdUser);
    });
  });

  describe('save', () => {
    it('should save a user', async () => {
      const user: User = {
        id: 1,
        username: 'brock',
        password: 'hashed',
        isAdmin: false,
        email: 'brock@test.com',
        tokenVersion: 0,
        caughtPokemonIdArray: [],
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      userRepositoryMock.save.mockResolvedValue(user);

      const result = await userService.save(user);

      expect(userRepositoryMock.save).toHaveBeenCalledWith(user);
      expect(result).toEqual(user);
    });
  });

  describe('delete', () => {
    it('should do nothing if user does not exist', async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(null);

      await userService.delete(999);

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({ id: 999 });
      expect(userRepositoryMock.save).not.toHaveBeenCalled();
    });

    it('should soft delete user', async () => {
      const user: User = {
        id: 1,
        username: 'ash',
        password: 'hashed',
        isAdmin: false,
        email: 'ash@test.com',
        tokenVersion: 0,
        caughtPokemonIdArray: [],
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      userRepositoryMock.findOneBy.mockResolvedValue(user);
      userRepositoryMock.save.mockResolvedValue({
        ...user,
        deleted: true,
      } as User);

      await userService.delete(1);

      expect(user.deleted).toBe(true);
      expect(userRepositoryMock.save).toHaveBeenCalledWith(user);
    });
  });
});
