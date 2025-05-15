export function gidToRestId(gid: string): number {
	// GID looks like this: gid://shopify/AppSubscription/31179505971
	// The number at the end is the rest ID
	return Number(gid.split('/').at(-1));
}
