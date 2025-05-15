import { PrismaClient } from '@prisma/client';
import { type LogMessageStatus, dd } from './datadog.js';

export const prisma = new PrismaClient();
export const db = prisma.$extends({
	query: {
		$allModels: {
			async $allOperations({ model, operation, args, query }) {
				const startTime = performance.now();
				let status: LogMessageStatus = 'info';
				try {
					const result = await query(args);
					return result;
				} catch (e) {
					status = 'error';
					throw e;
				} finally {
					const endTime = performance.now();
					dd({
						message: `DB - ${operation} ${model}`,
						status,
						args,
						duration: endTime - startTime,
					});
				}
			},
		},
	},
});
