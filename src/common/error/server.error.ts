export class ServerError extends Error {
  constructor(message = 'Internal Server Error') {
    super(message);

    // Set the prototype explicitly.
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}
