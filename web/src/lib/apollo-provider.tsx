'use client';

import { ApolloProvider } from '@apollo/client';
import { getApolloClient } from './apollo';
import type { ReactNode } from 'react';

export function ApolloRootProvider({ children }: { children: ReactNode }) {
  return <ApolloProvider client={getApolloClient()}>{children}</ApolloProvider>;
}
