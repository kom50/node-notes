import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { CreateUserInput } from '../types/index.js';

export class UserService {
  async createUser(input: CreateUserInput) {
    const hashedPassword = await bcrypt.hash(input.password, 12);

    return prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        password: hashedPassword,
      },
    });
  }

  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async validatePassword(password: string, hashedPassword: string) {
    return bcrypt.compare(password, hashedPassword);
  }

  async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { posts: true },
    });
  }

  async getAllUsers() {
    return prisma.user.findMany({
      include: { posts: true },
    });
  }
}
