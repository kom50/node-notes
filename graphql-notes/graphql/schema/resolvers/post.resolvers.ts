import { Post } from '@prisma/client';
import { PostService } from '../../../services/post.service.js';
import { Context } from '../../context/index.js';

const postService = new PostService();
interface POST_RESOLVER {
  published: boolean;
  limit: number;
  offset: number;
  sortBy: { field: PostSortField; order: 'ASC' | 'DESC' };
}

enum PostSortField {
  TITLE = 'TITLE',
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
}

// Create the mapping object
const postSortFieldMap: Record<PostSortField, keyof Post> = {
  [PostSortField.TITLE]: 'title',
  [PostSortField.CREATED_AT]: 'createdAt',
  [PostSortField.UPDATED_AT]: 'updatedAt',
};

export const postResolvers = {
  Query: {
    posts: async (
      _: any,
      {
        published = false,
        limit = 10,
        offset = 0,
        sortBy = { field: PostSortField.CREATED_AT, order: 'DESC' },
      }: POST_RESOLVER
    ) => {
      return postService.getAllPosts({ published, limit, offset, sortBy });
    },
    post: async (_: any, { id }: { id: string }) => {
      return postService.getPostById(id);
    },
    postsByUser: async (_: any, { userId }: { userId: string }) => {
      return postService.getPostsByUser(userId);
    },
  },

  Mutation: {
    createPost: async (_: any, { input }: any, context: Context) => {
      if (!context.userId) {
        throw new Error('Not authenticated');
      }
      return postService.createPost(context.userId, input);
    },

    updatePost: async (_: any, { id, input }: any, context: Context) => {
      const post = await postService.getPostById(id);
      if (!post) {
        throw new Error('Post not found');
      }
      if (post.authorId !== context.userId) {
        throw new Error('Not authorized');
      }
      return postService.updatePost(id, input);
    },

    deletePost: async (_: any, { id }: { id: string }, context: Context) => {
      const post = await postService.getPostById(id);
      if (!post) {
        throw new Error('Post not found');
      }
      if (post.authorId !== context.userId) {
        throw new Error('Not authorized');
      }
      return postService.deletePost(id);
    },

    publishPost: async (_: any, { id }: { id: string }, context: Context) => {
      const post = await postService.getPostById(id);
      if (!post) {
        throw new Error('Post not found');
      }
      if (post.authorId !== context.userId) {
        throw new Error('Not authorized');
      }
      return postService.publishPost(id);
    },

    unpublishPost: async (_: any, { id }: { id: string }, context: Context) => {
      const post = await postService.getPostById(id);
      if (!post) {
        throw new Error('Post not found');
      }
      if (post.authorId !== context.userId) {
        throw new Error('Not authorized');
      }
      return postService.unpublishPost(id);
    },
  },
};
