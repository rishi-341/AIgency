import type { AuthUser } from "../services/auth.service";

export function presentAuthUser(user: AuthUser) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    accountType: user.accountType,
    role: user.role,
  };
}
