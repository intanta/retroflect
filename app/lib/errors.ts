export class NotFoundError extends Error {
	constructor(message = 'Not found', options?: ErrorOptions) {
		super(message, options)
		this.name = 'NotFoundError'
	}
}
