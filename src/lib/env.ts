export function appUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_APP_URL is not set. " +
      "Set it in .env.local for development (e.g. http://localhost:3000) " +
      "and configure it in your hosting provider for production."
    );
  }
  return url;
}
