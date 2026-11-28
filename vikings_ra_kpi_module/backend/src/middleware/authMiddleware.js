import env from '../config/env.js';

export const ALLOWED_DEMO_ROLES = [
  'Manager',
  'Accounting',
  'Authorized Staff',
  'Administrator',
  'Owner',
  'owner',
  'Cashier',
  'cashier',
  'Staff'
];

/**
 * Authentication Middleware:
 * Extracts session role from 'x-demo-role' header or defaults to 'Manager'.
 * Allows seamless role traversal across VikingsERP modules.
 */
export function authenticate(req, res, next) {
  const role = req.get('x-demo-role') || 'Manager';

  // Normalize case-insensitive match
  const matchedRole = ALLOWED_DEMO_ROLES.find(r => r.toLowerCase() === role.toLowerCase()) || 'Manager';

  req.user = {
    id: 'vikings-user-session',
    name: matchedRole === 'Owner' || matchedRole === 'owner' ? 'Michelle Saet (Owner)' : `Vikings ${matchedRole}`,
    role: matchedRole
  };

  next();
}

export default authenticate;
