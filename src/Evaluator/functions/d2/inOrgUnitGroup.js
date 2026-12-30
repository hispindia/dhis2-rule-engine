import { toText } from "../../values.js";

// d2:inOrgUnitGroup(text) - true if the current organisation unit is in the group,
// given by ID or code.
//
// options.orgUnitGroups can be:
//   - an array of group IDs/codes the current organisation unit belongs to, or
//   - an object mapping group ID/code to the list of member organisation unit UIDs;
//     the current organisation unit is options.orgUnit (or V{org_unit}).
export default function inOrgUnitGroup([group], context) {
  const groups = context.options.orgUnitGroups;
  const wanted = toText(group);

  if (!groups) {
    return false;
  }

  if (Array.isArray(groups)) {
    return groups.map(toText).includes(wanted);
  }

  const members = groups[wanted];

  if (!Array.isArray(members)) {
    return false;
  }

  const orgUnit = toText(context.getOrgUnit()).replace(/'/g, "");

  return members.map(toText).includes(orgUnit);
}
