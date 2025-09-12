import { gql } from 'graphql-tag';

export const typeDefs = gql`
  type User {
    id: ID!
    email: String!
    name: String
    posts: [Post!]!
    createdAt: String!
    updatedAt: String!
  }

  type Post {
    id: ID!
    title: String!
    content: String
    published: Boolean!
    author: User!
    createdAt: String!
    updatedAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input CreateUserInput {
    email: String!
    name: String
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input CreatePostInput {
    title: String!
    content: String
    published: Boolean
  }

  input UpdatePostInput {
    title: String
    content: String
    published: Boolean
  }

  # Defines the possible fields for sorting.
  enum PostSortField {
    TITLE
    CREATED_AT
    UPDATED_AT
  }

  # Defines the sort order.
  enum SortOrder {
    ASC
    DESC
  }

  # An input type to combine a sorting field with its direction.
  input SortByInput {
    field: PostSortField!
    order: SortOrder!
  }

  type Query {
    # User queries
    me: User
    users: [User!]!
    user(id: ID!): User

    # Post queries
    post(id: ID!): Post
    # posts: [Post!]!
    # postsByUser(userId: ID!): [Post!]!
    # posts(published: Boolean): [Post!]!
    posts(
      published: Boolean
      limit: Int = 10 # How many items to return
      offset: Int = 0 # How many items to skip
      sortBy: SortByInput # The field and order to sort by
    ): [Post!]!

    postsByUser(userId: ID!, published: Boolean): [Post!]!
  }

  type Mutation {
    # Auth mutations
    signup(input: CreateUserInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!

    # Post mutations
    createPost(input: CreatePostInput!): Post!
    updatePost(id: ID!, input: UpdatePostInput!): Post!
    deletePost(id: ID!): Post!
    publishPost(id: ID!): Post!
    unpublishPost(id: ID!): Post!
  }
`;
