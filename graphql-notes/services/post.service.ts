import { Post } from '@prisma/client';
import prisma from '../config/database.js';
import { CreatePostInput, UpdatePostInput } from '../types/index.js';

enum PostSortField {
  TITLE = 'TITLE',
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
}

// Mapping of PostSortField to Prisma field names
const postSortFieldMap: Record<PostSortField, keyof Post> = {
  [PostSortField.TITLE]: 'title',
  [PostSortField.CREATED_AT]: 'createdAt',
  [PostSortField.UPDATED_AT]: 'updatedAt',
};

interface PostResolverArgs {
  published?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: { field: PostSortField; order: 'ASC' | 'DESC' };
}

export class PostService {
  async createPost(userId: string, input: CreatePostInput) {
    return prisma.post.create({
      data: {
        title: input.title,
        content: input.content,
        published: input.published || false,
        authorId: userId,
      },
      include: { author: true },
    });
  }

  async getPostById(id: string) {
    return prisma.post.findUnique({
      where: { id },
      include: { author: true },
    });
  }

  async getAllPosts({
    published = false,
    limit = 10,
    offset = 0,
    sortBy = { field: PostSortField.CREATED_AT, order: 'DESC' },
  }: PostResolverArgs) {
    const whereClause = { published }; // Extract where for reuse

    const [posts, totalCount] = await prisma.$transaction([
      prisma.post.findMany({
        include: { author: true },
        where: whereClause,
        orderBy: {
          [postSortFieldMap[sortBy.field]]: sortBy.order.toLowerCase() as
            | 'asc'
            | 'desc',
        },
        skip: offset,
        take: limit,
      }),
      prisma.post.count({ where: whereClause }), // Total matching records
    ]);

    return posts;
    // return {
    //   posts,
    //   totalCount, // Use for calculating pages: Math.ceil(totalCount / limit)
    // };

    // return prisma.post.findMany({
    //   where: { published },
    //   include: { author: true },
    //   orderBy: {
    //     [postSortFieldMap[sortBy.field]]: sortBy.order.toLowerCase() as
    //       | "asc"
    //       | "desc",
    //   },
    //   skip: offset,
    //   take: limit,
    // });
  }

  async getPostsByUser(userId: string) {
    return prisma.post.findMany({
      where: { authorId: userId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updatePost(id: string, input: UpdatePostInput) {
    return prisma.post.update({
      where: { id },
      data: {
        title: input.title,
        content: input.content,
        published: input.published,
      },
      include: { author: true },
    });
  }

  async deletePost(id: string) {
    return prisma.post.delete({
      where: { id },
      include: { author: true },
    });
  }

  async publishPost(id: string) {
    return prisma.post.update({
      where: { id },
      data: { published: true },
      include: { author: true },
    });
  }

  async unpublishPost(id: string) {
    return prisma.post.update({
      where: { id },
      data: { published: false },
      include: { author: true },
    });
  }
}
