### What is GraphQL?

GraphQL is a query language for your API. It provides a more efficient, powerful, and flexible alternative to REST.

###### Key Features:

- **Ask for What You Need:** Clients can request exactly the data they require, nothing more, nothing less. This solves the over-fetching and under-fetching problems common in REST.
- **One Endpoint**: A GraphQL API typically exposes a single endpoint, simplifying API architecture compared to REST's multiple endpoints for different resources.
- **Strongly Typed:** A GraphQL server is defined by a type system (schema), ensuring all data is consistent and predictable.

### GraphQL vs. REST: A Quick Comparison

| Aspect           | REST                                                                 | GraphQL                                               |
| ---------------- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| Data Fetching    | Client receives a fixed data structure, potentially with extra data. | Client specifies the exact data fields needed.        |
| Endpoints        | Multiple endpoints for different resources (/posts, /users).         | Single endpoint, e.g., /graphql.                      |
| Network Requests | Can require multiple roundtrips to fetch related data.               | Can fetch all necessary data in a single request.     |
| Versioning       | Often requires versioning (/v1/users).                               | Schemas can evolve without breaking existing clients. |

### **Core GraphQL Concepts**

**1. The Schema**

The schema is the core of a GraphQL service. It defines the API's entire type system, including all available fields and relationships.

**Example Schema Definition Language (SDL):**

```gql
type Post {
  id: ID!
  title: String!
  content: String
  published: Boolean!
  author: User!
}

type User {
  id: ID!
  name: String!
  email: String!
  posts: [Post!]!
}

type Query {
  posts: [Post!]!
  post(id: ID!): Post
}

type Mutation {
  createPost(title: String!, content: String): Post!
}
```

**2. Operations: Queries, Mutations, and Subscriptions**

**Queries (Fetching Data)**

Used for reading and retrieving data.

**Example Query:**

Request a list of post titles along with the name of each post's author.

```gql
query {
  posts {
    id
    title
    author {
      name
    }
  }
}
```

**Example Response:**

```json
{
  "data": {
    "posts": [
      {
        "id": "1",
        "title": "My First Post",
        "author": {
          "name": "Jane Doe"
        }
      },
      {
        "id": "2",
        "title": "GraphQL is Fun",
        "author": {
          "name": "John Smith"
        }
      }
    ]
  }
}
```

**Mutations (Modifying Data)**
Used for writing, creating, updating, and deleting data.
**Example Mutation:**
Create a new post and retrieve its ID and title in the response.

```gql
mutation {
  createPost(title: "My New Post", content: "This is some new content.") {
    id
    title
  }
}
```

**Example Response:**

```json
{
  "data": {
    "createPost": {
      "id": "3",
      "title": "My New Post"
    }
  }
}
```

**Subscriptions (Real-time Data)**

Used for listening to real-time changes or events on the server.

**Example Subscription:**

Listen for new posts as they are created.

```gql
subscription {
  newPost {
    id
    title
  }
}
```

**3. Fragments (Reusing Fields)**

Fragments allow you to reuse parts of a query in multiple places, avoiding repetition.

**Example Fragment:**

```gql
fragment PostFields on Post {
  id
  title
  content
}

query MyPosts {
  posts {
    ...PostFields
  }
}

mutation CreateNewPost {
  createPost(title: "Another Post", content: "More content.") {
    ...PostFields
  }
}
```

**4. Variables (Dynamic Data)**

Variables allow you to pass dynamic values into your queries and mutations without having to manually concatenate strings.

**Example Query with Variables:**

```gql
query GetPostById($postId: ID!) {
  post(id: $postId) {
    id
    title
  }
}
```

**Variables (JSON):**

```json
{
  "postId": "1"
}
```

### Tooling and Best Practices

##### The GraphQL Ecosystem

- **Client-Side Libraries**: Frameworks like Apollo Client, gql.tada, and Relay handle fetching and caching data on the frontend.
- **Server-Side Implementations**: Available for many languages (JavaScript, Python, Go, Java, etc.) to build a GraphQL API.
- **GraphiQL/GraphQL Playground**: Interactive, in-browser IDEs for exploring and testing your GraphQL API.

##### Best Practices

- **Name your operations**: Give your queries and mutations meaningful names for easier debugging and logging.
- **Use fragments**: Reduce code duplication by reusing field sets.
- **Use variables**: Avoid hardcoding values directly in your queries.
- **Type-safety with gql.tada**: Use gql.tada to get end-to-end type safety in your TypeScript projects.
- **Run gql.tada check**: Use this CLI command to validate your GraphQL queries against your schema at build-time.

#### Useful links

- https://graphql-demo.mead.io/
- https://gql-tada.0no.co
- https://graphql.com/learn
- https://apis.guru/graphql-voyager/
- https://github.com/Comcast/graphvinci?tab=readme-ov-file
- https://www.digitalocean.com/community/tutorials/graphql-graphql-sdl
- https://apis.guru/
- https://aws.amazon.com/what-is/database-sharding/

### Folder structure

![alt text](image.png)
