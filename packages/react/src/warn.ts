/** Show a warning to the developer. Does nothing in production. */
export function warn(message: string) {
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.warn(`[react-cookiebot] ${message}`);
  }
}
