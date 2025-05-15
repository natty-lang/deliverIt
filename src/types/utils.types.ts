export type NotNullObject<T> = {
	[P in keyof T]: NonNullable<T[P]>;
};

export type GqlNode<T> = {
	node: T;
};
export type GqlEdges<T> = {
	edges: GqlNode<T>[];
};
export type SnakeCase<S extends string> = S extends `${infer T}${infer U}`
	? `${T extends Capitalize<T> ? '_' : ''}${Lowercase<T>}${SnakeCase<U>}`
	: S;
export type ConvertKeysToSnakeCase<T> = {
	[K in keyof T as SnakeCase<string & K>]: T[K] extends object
		? ConvertKeysToSnakeCase<T[K]>
		: T[K];
};
export type DeepRequired<T> = NonNullable<
	T extends object ? { [K in keyof T]-?: DeepRequired<NonNullable<T[K]>> } : T
>;
