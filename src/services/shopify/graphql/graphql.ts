import { dd } from '../../../datadog.js';
import type { Session } from '../../../session.js';
import shopify from '../../../shopify.js';
import type { DeepRequired } from '../../../types/index.js';
import type { PageInfo } from '../../../types/shopify.graphql.types.js';
import { type RetryValidation, withRetry } from '../../../utils/retry.js';
type UserError = {
	field: string;
	message: string;
};

export async function graphql<
	T extends { result?: unknown } = { result: unknown },
>(
	session: Session,
	query: string,
	variables?: { [x: string]: unknown },
	retryConfig?: RetryValidation
) {
	const cb = async () => request(session, query, variables);
	const validation: RetryValidation = {
		messages: ['no response available', ...(retryConfig?.messages || [])],
	};
	if (retryConfig?.codes) {
		validation.codes = retryConfig.codes;
	}
	validation.retryOnServerError = retryConfig?.retryOnServerError ?? true;
	return withRetry<DeepRequired<T['result']>>(cb, validation);
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export async function request<T extends { result?: unknown } = any>(
	session: Session,
	query: string,
	variables?: { [x: string]: unknown }
): Promise<DeepRequired<T['result']>> {
	// biome-ignore lint/suspicious/noImplicitAnyLet: <explanation>
	let response;
	try {
		const client = new shopify.api.clients.Graphql({ session });
		response = await client.request(query, {
			variables: variables,
			retries: 2,
		});
		dd({
			message: 'Shopify Graphql API Response',
			query,
			variables,
			response,
		});
		const userErrors: [UserError] = response?.data?.result?.userErrors || [];
		if (userErrors.length > 0) {
			const errorMessages = userErrors.map((error) => error.message).join(', ');
			throw new Error(errorMessages);
		}
		return response.data.result;
	} catch (e) {
		dd({
			message: 'Shopify Graphql API Error',
			query,
			variables,
			error: (e as Error).message,
			status: 'error',
			response,
		});
		throw e;
	}
}

type ExtractResultType<T> = T extends { result?: infer R } ? NonNullable<R> : T;

type RemovePageInfo<T> = T extends { pageInfo: PageInfo }
	? Omit<T, 'pageInfo'>
	: T extends object
		? { [K in keyof T]: RemovePageInfo<T[K]> }
		: T;

export async function graphqlWithPagination<T extends { result?: unknown }>(
	session: Session,
	query: string,
	variables?: { [x: string]: unknown },
	paginationPath?: string,
	retryConfig?: RetryValidation
): Promise<DeepRequired<RemovePageInfo<ExtractResultType<T>>>> {
	const response = await graphql<T>(session, query, variables, retryConfig);

	if (!response) {
		throw new Error('No response received from GraphQL query');
	}

	if (!paginationPath) {
		return response as DeepRequired<RemovePageInfo<ExtractResultType<T>>>;
	}

	let hasNextPage = true;
	let cursor = null;
	const accumulatedNodes: unknown[] = [];

	// Get nodes from first page
	const firstPageField = getNestedProperty(response, paginationPath);
	const firstPageNodes = getNestedProperty(response, `${paginationPath}.nodes`);
	const firstPageInfo = firstPageField?.pageInfo;

	if (Array.isArray(firstPageNodes)) {
		accumulatedNodes.push(...firstPageNodes);
	}

	hasNextPage = firstPageInfo?.hasNextPage || false;
	cursor = firstPageInfo?.endCursor || null;

	while (hasNextPage) {
		const nextPageResponse = await graphql<T>(
			session,
			query,
			{ ...variables, after: cursor },
			retryConfig
		);

		if (!nextPageResponse) {
			break;
		}

		const nextNodes = getNestedProperty(
			nextPageResponse,
			`${paginationPath}.nodes`
		);
		const nextPageInfo = getNestedProperty(
			nextPageResponse,
			`${paginationPath}.pageInfo`
		);

		if (Array.isArray(nextNodes)) {
			accumulatedNodes.push(...nextNodes);
		}

		hasNextPage = nextPageInfo?.hasNextPage || false;
		cursor = nextPageInfo?.endCursor || null;
	}

	const pathParts = paginationPath.split('.');
	let current = response as Record<string, unknown>;

	for (let i = 0; i < pathParts.length - 1; i++) {
		if (!current[pathParts[i]]) {
			current[pathParts[i]] = {};
		}
		current = current[pathParts[i]] as Record<string, unknown>;
	}

	const lastPart = pathParts[pathParts.length - 1];
	const originalField = current[lastPart] as Record<string, unknown>;
	current[lastPart] = {
		nodes: accumulatedNodes,
		...(originalField.edges ? { edges: originalField.edges } : {}),
	};

	return response as DeepRequired<RemovePageInfo<ExtractResultType<T>>>;
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
function getNestedProperty(obj: any, path: string) {
	return path.split('.').reduce((prev, curr) => {
		// biome-ignore lint/complexity/useOptionalChain: <explanation>
		return prev && prev[curr] ? prev[curr] : null;
	}, obj);
}
