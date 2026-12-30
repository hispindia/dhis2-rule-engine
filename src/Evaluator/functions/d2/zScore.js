import tables from "./zScoreTables.js";

//
// WHO LMS z-score calculation shared by d2:zScoreWFA, d2:zScoreHFA and d2:zScoreWFH.
// Follows the DHIS2 expression parser (ZScore.kt):
//  - LMS formula, with the WHO restricted calculation beyond +/-3 SD
//  - result rounded to 2 decimals
//  - weight-for-height interpolates between the 0.1 cm rows and switches from the
//    weight-for-length to the weight-for-height standard at 87 cm
// Returns null when an input is out of range or not valid.
//

const MALE_CODES = ["male", "ma", "m", "0", "false"];
const FEMALE_CODES = ["female", "fe", "f", "1", "true"];
const WFH_HEIGHT_STANDARD_FROM = 87.0;

const MODES = {
  WFA: { table: "wfa", step: 1 },
  HFA: { table: "hfa", step: 1 },
  WFH: { table: "wfh", step: 0.1 }
};

function genderIndex(gender) {
  if (gender === null || gender === undefined) {
    return null;
  }

  if (typeof gender === "boolean") {
    return gender ? 1 : 0;
  }

  if (typeof gender === "number") {
    if (gender === 0) return 0;
    if (gender === 1) return 1;
    return null;
  }

  const code = String(gender).trim().toLowerCase();

  if (code === "") {
    return null;
  }

  if (MALE_CODES.includes(code)) return 0;
  if (FEMALE_CODES.includes(code)) return 1;

  // DHIS2 docs: any other value means female.
  return 1;
}

function row(table, index) {
  const entry = table[index];
  return entry ? { l: entry[0], m: entry[1], s: entry[2] } : null;
}

function interpolatedRow(table, height) {
  const tenths = Math.floor(height * 10 + 1e-9);
  const fraction = height * 10 - tenths;
  const lower = row(table, tenths - 450); // row 0 is 45.0 cm

  if (!lower) {
    return null;
  }

  if (fraction < 1e-9) {
    return lower;
  }

  let upper;

  if ((tenths + 1) / 10 === WFH_HEIGHT_STANDARD_FROM) {
    // Do not interpolate across the switch from length to height: extend the
    // weight-for-length curve from its last two rows instead.
    const previous = row(table, tenths - 451);
    upper = {
      l: 2 * lower.l - previous.l,
      m: 2 * lower.m - previous.m,
      s: 2 * lower.s - previous.s
    };
  } else {
    upper = row(table, tenths - 449);
  }

  if (!upper) {
    return lower;
  }

  return {
    l: lower.l + fraction * (upper.l - lower.l),
    m: lower.m + fraction * (upper.m - lower.m),
    s: lower.s + fraction * (upper.s - lower.s)
  };
}

function measurementAt(lms, z) {
  return lms.l === 0
    ? lms.m * Math.exp(lms.s * z)
    : lms.m * Math.pow(1 + lms.l * lms.s * z, 1 / lms.l);
}

function zScoreFromLms(lms, measurement) {
  let z = lms.l === 0
    ? Math.log(measurement / lms.m) / lms.s
    : (Math.pow(measurement / lms.m, lms.l) - 1) / (lms.l * lms.s);

  if (z > 3) {
    const sd3 = measurementAt(lms, 3);
    z = 3 + (measurement - sd3) / (sd3 - measurementAt(lms, 2));
  } else if (z < -3) {
    const sd3neg = measurementAt(lms, -3);
    z = -3 + (measurement - sd3neg) / (measurementAt(lms, -2) - sd3neg);
  }

  const rounded = Math.round(z * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

export default function zScore(mode, parameter, measurement, gender) {
  const sex = genderIndex(gender);

  if (sex === null || parameter === null || measurement === null ||
      parameter === undefined || measurement === undefined) {
    return null;
  }

  const x = Number(parameter);
  const y = Number(measurement);

  if (!Number.isFinite(x) || !Number.isFinite(y) || y <= 0) {
    return null;
  }

  const { table: tableName, step } = MODES[mode];
  const table = tables[tableName][sex === 0 ? "boy" : "girl"];
  const maxIndex = table.length - 1;

  let lms;

  if (mode === "WFH") {
    if (x < 45 || x > 120) {
      return null;
    }
    lms = interpolatedRow(table, x);
  } else {
    if (!Number.isInteger(x) || x < 0 || x > maxIndex * step) {
      return null;
    }
    lms = row(table, x);
  }

  if (!lms) {
    return null;
  }

  const z = zScoreFromLms(lms, y);
  return Number.isFinite(z) ? z : null;
}
