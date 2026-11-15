import type { Role } from '../../generated/prisma/client.js';

export interface AuthenticatedUser {
  userId: number;
  email: string;
  name: string;
  role: Role;
}
