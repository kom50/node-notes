import { IResolvers } from '@graphql-tools/utils';
import pkg from 'lodash';
import { userResolvers } from './user.resolvers.js';
import { postResolvers } from './post.resolvers.js';

const { merge } = pkg;

const rootResolvers: IResolvers = merge(
  {}, // Start with an empty object
  userResolvers,
  postResolvers
);

export default rootResolvers;
