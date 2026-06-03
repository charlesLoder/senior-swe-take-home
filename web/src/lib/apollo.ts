'use client';

import {
  ApolloClient,
  HttpLink,
  InMemoryCache,
  type NormalizedCacheObject,
} from '@apollo/client';

let client: ApolloClient<NormalizedCacheObject> | undefined;

export const getApolloClient = (): ApolloClient<NormalizedCacheObject> => {
  if (client) return client;
  client = new ApolloClient({
    link: new HttpLink({
      uri: process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/graphql',
    }),
    cache: new InMemoryCache(),
  });
  return client;
};
