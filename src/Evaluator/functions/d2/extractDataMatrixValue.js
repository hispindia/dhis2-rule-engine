import { toText } from "../../values.js";
import {
  SYMBOLOGY_IDENTIFIERS,
  SUPPORTED_SYMBOLOGIES,
  GROUP_SEPARATOR,
  APPLICATION_IDENTIFIERS,
  FIXED_LENGTH_BY_PREFIX
} from "./gs1Elements.js";

// d2:extractDataMatrixValue(key, value) - returns the GS1 value linked to the
// application identifier given by key ('gtin', 'lot number', 'expiration date',
// 'serial number', an AI such as '01', ...).

const KEY_ALIASES = {
  "gtin": "01",
  "lot number": "10",
  "batch number": "10",
  "production date": "11",
  "best before date": "15",
  "expiration date": "17",
  "serial number": "21"
};

function simplify(value) {
  return value.toLowerCase().replace(/[ _-]/g, "");
}

function resolveKey(key) {
  if (KEY_ALIASES[key] !== undefined) {
    return KEY_ALIASES[key];
  }

  if (APPLICATION_IDENTIFIERS[key] !== undefined) {
    return key;
  }

  const simplified = simplify(key);

  for (const [ai, name] of Object.entries(APPLICATION_IDENTIFIERS)) {
    if (simplify(name) === simplified) {
      return ai;
    }
  }

  return null;
}

// Longest application identifier at the start of the group.
function applicationIdentifier(group) {
  for (const size of [4, 3, 2]) {
    const candidate = group.substring(0, size);
    if (APPLICATION_IDENTIFIERS[candidate] !== undefined) {
      return candidate;
    }
  }

  return null;
}

function readGroups(groups, data) {
  for (const group of groups) {
    let rest = group;

    while (rest.length > 0) {
      const ai = applicationIdentifier(rest);

      if (ai === null) {
        break;
      }

      const fixed = FIXED_LENGTH_BY_PREFIX[ai.substring(0, 2)];
      const end = fixed === undefined ? rest.length : Math.min(fixed, rest.length);

      data[ai] = rest.substring(ai.length, end);
      rest = rest.substring(end);
    }
  }
}

export default function extractDataMatrixValue([key, value]) {
  if (key === null || key === undefined) {
    return null;
  }

  const ai = resolveKey(toText(key));

  if (ai === null || value === null || value === undefined) {
    return null;
  }

  const text = toText(value);

  if (text.length < 3) {
    return null;
  }

  const symbology = text.substring(0, 3);

  if (!SUPPORTED_SYMBOLOGIES.includes(symbology)) {
    return null;
  }

  const data = {};
  readGroups(text.substring(3).split(GROUP_SEPARATOR), data);

  return data[ai] === undefined ? null : data[ai];
}

export { SYMBOLOGY_IDENTIFIERS };
