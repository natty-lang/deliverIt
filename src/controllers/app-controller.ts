import { COURIERS } from '../constants.js';
import { db } from '../db.js';

export async function isShopFulfilledBased(
	shopDomain: string
): Promise<boolean> {
	const installation = await db.installation.findUnique({
		where: {
			domain_courier: {
				domain: shopDomain,
				courier: COURIERS.HFD,
			},
		},
		include: {
			settings: true,
		},
	});

	return installation?.settings?.isFulfilledBased ?? false;
}
