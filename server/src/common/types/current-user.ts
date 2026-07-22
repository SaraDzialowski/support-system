import { UserRole } from '../../database/entities';

/**
 * The acting user for the current request. In this POC there is no real
 * identity provider — CurrentUserMiddleware fabricates this from a request
 * header. In production it would be populated from the government SSO/IdP
 * token; every consumer downstream (services, audit log) already reads it
 * through this same shape, so swapping the source is isolated to the
 * middleware (see README "הרשאות").
 */
export interface CurrentUser {
  id: string;
  fullName: string;
  role: UserRole;
  governmentOfficeId: string;
}

declare global {
  // Augmenting Express's Request type requires the `namespace` syntax — no ES2015 module equivalent exists for ambient declaration merging.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      currentUser?: CurrentUser;
    }
  }
}
