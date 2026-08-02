/**
 * What `GET /api/auth/me` returns. No password field of any kind reaches the
 * client — `passwordHash` is `select: false` on the model (spec §5.1).
 */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
