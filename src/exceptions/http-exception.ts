import type { HttpCode } from '../types/index.js';

export class HttpException extends Error {
	public status;
	constructor(message: Capitalize<string>, status: HttpCode) {
		super(message);
		this.name = 'HttpException';
		this.status = status;
	}
}
