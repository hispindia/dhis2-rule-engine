import zScore from "./zScore.js";

// d2:zScoreWFA(ageInMonths, weight, sex) - weight-for-age z-score.
// WHO Child Growth Standards 0-60 months and WHO Growth Reference 2007 61-120 months.
export default function zScoreWFA([ageInMonths, weight, sex]) {
  return zScore("WFA", ageInMonths, weight, sex);
}
