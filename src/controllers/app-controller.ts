import {
	$Enums,
	type AutomaticMethod,
	type Courier,
	type Prisma,
	type Settings,
} from '@prisma/client';
import { COURIERS } from '../constants.js';
import { db } from '../db.js';
import { graphql } from '../services/shopify/graphql/graphql.js';
import { CREATE_METAFIELD_DEFINITION } from '../services/shopify/graphql/mutations.js';
import { GET_LOCATION_METAFIELDS } from '../services/shopify/graphql/queries.js';
import type { Session } from '../session.js';
import type { LocationMetafieldDefinition } from '../types/app-settings.types.js';
import type {
	CreateMetafieldDefinitionMutation,
	CreateMetafieldDefinitionMutationVariables,
	GetMetafieldDefinitionsQuery,
} from '../types/generated/admin/admin.generated.js';
import type { SetAppSettingsBody } from '../types/settings-router.types.js';
import { MetafieldOwnerType } from '../types/shopify.graphql.types.js';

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
		throw new Error('Installation not found');
	}
	return installation.settings;
}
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

	return (
		installation?.settings?.automaticMethod ===
		$Enums.AutomaticMethod.FULFILLMENT_CREATED
	);
}

export async function updateAppSettings(
	domain: string,
	settings: SetAppSettingsBody
) {
	const installationSettingsData: Omit<
		Prisma.SettingsCreateInput,
		'installation'
	> = {
		automaticMethod: settings.sendDeliveryTrigger as AutomaticMethod,
		expressDeliveryName: settings.expressShippingMethodName,
	};
	return db.installation.upsert({
		where: {
			domain_courier: {
				domain,
				courier: COURIERS.HFD,
			},
		},
		update: {
			settings: {
				upsert: {
					update: installationSettingsData,
					create: installationSettingsData,
				},
			},
		},
		create: {
			domain,
			courier: COURIERS.HFD,
			settings: {
				create: installationSettingsData,
			},
		},
		include: {
			settings: true,
		},
	});
}

export async function createLocationMetafields(
	session: Session,
	definitions: {
		[key: string]: LocationMetafieldDefinition;
	}
) {
	const metafieldDefinitions = await graphql<GetMetafieldDefinitionsQuery>(
		session,
		GET_LOCATION_METAFIELDS
	);
	for (const definition of Object.values(definitions)) {
		const existingDefinition = metafieldDefinitions?.nodes.find(
			(node) =>
				node.key === definition.key && node.namespace === definition.namespace
		);
		if (existingDefinition) {
			continue;
		}
		const createDefinitionVariable: CreateMetafieldDefinitionMutationVariables =
			{
				definition: {
					...definition,
					ownerType: MetafieldOwnerType.Location,
					pin: true,
				},
			};
		await graphql<CreateMetafieldDefinitionMutation>(
			session,
			CREATE_METAFIELD_DEFINITION,
			createDefinitionVariable
		);
	}
}
