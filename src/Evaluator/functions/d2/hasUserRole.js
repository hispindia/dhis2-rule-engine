import { toText } from "../../values.js";

// d2:hasUserRole(user role) - true if the current user has this role (UID).
// Roles are read from options.userRoles.
export default function hasUserRole([role], context) {
  const roles = context.options.userRoles || [];
  return roles.map(toText).includes(toText(role));
}
