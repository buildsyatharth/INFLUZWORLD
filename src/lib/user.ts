// src/lib/user.ts -- user shaping shared by the auth endpoints
import type { Role } from "./schemas";

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  displayName: string | null;
  role: Role;
  avatarUrl: string | null;
};

type UserLike = {
  id: string;
  email: string;
  name?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  role: Role;
};

export function toPublicUser(user: UserLike): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? user.displayName ?? user.email.split("@")[0],
    displayName: user.displayName ?? null,
    role: user.role,
    avatarUrl: user.avatarUrl ?? null,
  };
}
