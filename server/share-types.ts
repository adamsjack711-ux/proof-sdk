export type ShareState = 'ACTIVE' | 'PAUSED' | 'REVOKED' | 'DELETED';

export type ShareRole = 'viewer' | 'commenter' | 'editor' | 'owner_bot';

export const ACTIVE_SHARE_STATES: ReadonlySet<ShareState> = new Set<ShareState>([
  'ACTIVE',
]);

export const MUTABLE_SHARE_STATES: ReadonlySet<ShareState> = new Set<ShareState>([
  'ACTIVE',
  'PAUSED',
]);

export function isShareState(value: unknown): value is ShareState {
  return value === 'ACTIVE'
    || value === 'PAUSED'
    || value === 'REVOKED'
    || value === 'DELETED';
}

export function isShareRole(value: unknown): value is ShareRole {
  return value === 'viewer'
    || value === 'commenter'
    || value === 'editor'
    || value === 'owner_bot';
}

export const PUBLIC_DEFAULT_ROLE_ENV = 'PROOF_PUBLIC_DEFAULT_ROLE';

const warnedPublicDefaultRoleValues = new Set<string>();

/**
 * Role granted to a request that presents no share secret.
 *
 * Fails closed (`null`) unless a deployment explicitly opts into the legacy
 * "slug is the secret" model by setting PROOF_PUBLIC_DEFAULT_ROLE to a share
 * role, e.g. `editor`. `owner_bot` is rejected: it is an owner-equivalent role
 * and must never be handed to an unauthenticated caller.
 */
export function resolvePublicDefaultRole(): ShareRole | null {
  const raw = (process.env[PUBLIC_DEFAULT_ROLE_ENV] || '').trim().toLowerCase();
  if (!raw || raw === 'none') return null;
  if (raw === 'owner_bot' || !isShareRole(raw)) {
    if (!warnedPublicDefaultRoleValues.has(raw)) {
      warnedPublicDefaultRoleValues.add(raw);
      console.warn(`[share] Ignoring ${PUBLIC_DEFAULT_ROLE_ENV}="${raw}"; tokenless access stays denied`);
    }
    return null;
  }
  return raw;
}

