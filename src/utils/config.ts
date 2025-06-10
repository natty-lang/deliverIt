import dotenv from 'dotenv';
dotenv.config();

const map = {
	env: process.env.NODE_ENV ?? 'development',
	ShopifyApiKey: process.env.SHOPIFY_API_KEY,
	ShopifyApiSecret: process.env.SHOPIFY_API_SECRET,
	appName: process.env.APP_NAME || 'App name',
	databaseUrl: process.env.DATABASE_URL,
	dataDogApiKey: process.env.DATA_DOG_API_KEY,
	basicAuthUsername: process.env.BASIC_AUTH_USERNAME,
	basicAuthPassword: process.env.BASIC_AUTH_PASSWORD,
	useLocalLogs: process.env.USE_LOCAL_LOGS || 'false',
	appHandle: process.env.APP_HANDLE,
	timezone: process.env.TZ,
	hfdApiUrl: process.env.HFD_API_URL,
	hfdTrackingUrl: process.env.HFD_TRACKING_URL,
	appUrl: process.env.APP_URL,
	hfdTrackingBaseUrl: process.env.HFD_TRACKING_URL,
} as const;

export function config(key: keyof typeof map): string {
	if (map.env !== 'production' && key === 'dataDogApiKey' && !map[key]) {
		return '';
	}
	const value = map[key];
	if (!value) {
		throw new Error(`Invalid config key ${key}`);
	}
	return value;
}
