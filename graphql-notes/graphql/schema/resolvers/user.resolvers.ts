import { UserService } from '../../../services/user.service.js';
import { AuthPayload, Context } from '../../context/index.js';

const userService = new UserService();

export const userResolvers = {
  Query: {
    me: async (_: any, __: any, context: Context) => {
      if (!context.userId) {
        throw new Error('Not authenticated');
      }
      return userService.findUserById(context.userId);
    },
    users: async () => {
      return userService.getAllUsers();
    },
    user: async (_: any, { id }: { id: string }) => {
      return userService.findUserById(id);
    },
  },

  Mutation: {
    signup: async (
      _: any,
      { input }: any,
      context: Context
    ): Promise<AuthPayload> => {
      const existingUser = await userService.findUserByEmail(input.email);
      if (existingUser) {
        throw new Error('User already exists');
      }

      const user = await userService.createUser(input);
      const token = context.createToken(user.id);

      return { token, user };
    },

    login: async (
      _: any,
      { input }: any,
      context: Context
    ): Promise<AuthPayload> => {
      const user = await userService.findUserByEmail(input.email);
      if (!user) {
        throw new Error('Invalid credentials');
      }

      const isValidPassword = await userService.validatePassword(
        input.password,
        user.password
      );

      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      const token = context.createToken(user.id);

      return { token, user };
    },
  },
};
