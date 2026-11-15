export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.toLowerCase().includes('replace')) {
    throw new Error(
      'JWT_SECRET must be set to a private random value of at least 32 characters. See README.md.',
    );
  }
  return secret;
}
