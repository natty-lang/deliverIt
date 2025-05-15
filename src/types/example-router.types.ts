import { z } from 'zod';

export type ExampleGetDataParams = {
	id: string;
};
export type ExampleGetDataQuery = {
	shop: string;
};
export type ExampleGetDataResponse = {
	success: true;
	data: string;
};
export const examplePostDataRequestSchema = z.strictObject({
	id: z.number().int(),
	data: z.strictObject({
		name: z.string(),
	}),
});
export type ExamplePostDataRequest = z.infer<
	typeof examplePostDataRequestSchema
>;
