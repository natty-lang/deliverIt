export * from './utils.types.js';
export * from './routes.types.js';
import type { HTTP_CODES } from '../constants.js';
export * from './fulfillments-types.js';

export type HttpCode = (typeof HTTP_CODES)[keyof typeof HTTP_CODES];

export type ShopDomain = `${string}.myshopify.com`;
