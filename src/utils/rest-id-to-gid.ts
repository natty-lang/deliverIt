import type { ShopifyEntities } from '../types/shopify.rest.types.js';

export function restIdToGid(
	restId: number | string,
	entity: ShopifyEntities
): string {
	return `gid://shopify/${entity}/${restId}`;
}
