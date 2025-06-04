export const HTTP_CODES = {
	ERROR: 500,
	NOT_FOUND: 404,
	UNAUTHORIZED: 401,
	BAD_REQUEST: 400,
	CREATED: 201,
	SUCCESS: 200,
	PRECONDITION: 412,
} as const;

export const HFD_METAFIELD = {
	TOKEN_NAMESPACE: 'boa_hfd',
	TOKEN_KEY: 'token',
	CLIENT_ID_NAMESPACE: 'boa_hfd',
	CLIENT_ID_KEY: 'client_id',
} as const;
