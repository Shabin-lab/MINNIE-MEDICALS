import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

const link = new HttpLink({
  uri: import.meta.env.VITE_HASURA_GRAPHQL_URL,
  headers: {
    "x-hasura-admin-secret":
      import.meta.env.VITE_HASURA_ADMIN_SECRET,
  },
});

const client = new ApolloClient({
  link,
  cache: new InMemoryCache(),
});

export default client;