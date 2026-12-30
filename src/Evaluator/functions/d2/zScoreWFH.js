import zScore from "./zScore.js";

// d2:zScoreWFH(height, weight, sex) - weight-for-length/height z-score, 45-120 cm.
export default function zScoreWFH([height, weight, sex]) {
  return zScore("WFH", height, weight, sex);
}
