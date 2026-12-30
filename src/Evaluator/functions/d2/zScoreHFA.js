import zScore from "./zScore.js";

// d2:zScoreHFA(ageInMonths, height, sex) - length/height-for-age z-score.
// WHO Child Growth Standards 0-60 months and WHO Growth Reference 2007 61-228 months.
export default function zScoreHFA([ageInMonths, height, sex]) {
  return zScore("HFA", ageInMonths, height, sex);
}
