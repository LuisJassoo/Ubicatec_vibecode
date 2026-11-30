/**
 * Computes raw approval percentage (0–100) and Wilson lower-bound weighted score (0–1)
 * so well-reviewed events with smaller attendance are not buried by noisy high-volume items,
 * while single-vote items do not unfairly outrank established quality events.
 */
export function calculateApprovalMetrics(upvotes: number, downvotes: number): {
  approvalRate: number;
  weightedScore: number;
  totalVotes: number;
} {
  const safeUp = Math.max(0, Math.round(upvotes));
  const safeDown = Math.max(0, Math.round(downvotes));
  const totalVotes = safeUp + safeDown;

  if (totalVotes === 0) {
    return {
      approvalRate: 0,
      weightedScore: 0,
      totalVotes: 0,
    };
  }

  const p = safeUp / totalVotes;
  const approvalRate = Math.round(p * 100);

  // Wilson score lower bound with z = 1.28155 (80% confidence interval)
  const z = 1.28155;
  const z2 = z * z;
  const numerator =
    p + z2 / (2 * totalVotes) - z * Math.sqrt((p * (1 - p) + z2 / (4 * totalVotes)) / totalVotes);
  const denominator = 1 + z2 / totalVotes;
  const weightedScore = Math.max(0, Math.min(1, Number((numerator / denominator).toFixed(4))));

  return {
    approvalRate,
    weightedScore,
    totalVotes,
  };
}
