import {
	MutationCache,
	QueryCache,
	QueryClient,
	QueryClientProvider,
} from '@tanstack/react-query';
import React, { type ReactNode } from 'react';

/**
 * Sets up the QueryClientProvider from react-query.
 * @desc See: https://react-query.tanstack.com/reference/QueryClientProvider#_top
 */
type QueryProviderProps = {
	children: ReactNode;
};
export function QueryProvider({ children }: QueryProviderProps) {
	const client = new QueryClient({
		queryCache: new QueryCache(),
		mutationCache: new MutationCache(),
	});

	return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
