import type { Metadata } from 'next';
import './globals.css';
import { ApolloRootProvider } from '@/lib/apollo-provider';

export const metadata: Metadata = {
  title: 'Surveys',
  description: 'Senior fullstack take-home',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ApolloRootProvider>{children}</ApolloRootProvider>
      </body>
    </html>
  );
}
