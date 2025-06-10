import type { Courier, Settings } from '@prisma/client';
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

export async function getSettingsByDomainAndCourier(
	domain: string,
	courier: Courier = COURIERS.HFD
): Promise<Settings> {
	const installation = await db.installation.findUnique({
		where: {
			domain_courier: {
				domain,
				courier,
			},
		},
		include: {
			settings: true,
		},
	});
	if (!installation?.settings) {
		throw new Error('Shop Installation is not found');
	}
	return installation.settings;
}
