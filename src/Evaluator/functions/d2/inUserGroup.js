import { toText } from "../../values.js";

// d2:inUserGroup(text) - true if the current user is part of this user group (UID).
// Groups are read from options.userGroups.
export default function inUserGroup([group], context) {
  const groups = context.options.userGroups || [];
  return groups.map(toText).includes(toText(group));
}
