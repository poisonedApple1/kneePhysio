// Separate from pose estimation and CycleTracker: angles are included joint angles.
export function validatePlan(p) {
  return !!p && Number.isFinite(p.min) && Number.isFinite(p.max) && p.min >= 0 && p.max <= 180 && p.max - p.min >= 10 && Number.isInteger(p.reps) && p.reps >= 1 && p.reps <= 100;
}
export function rangeStatus(angle, plan) {
  if (!validatePlan(plan)) return 'unconfigured';
  if (!Number.isFinite(angle)) return 'unseen';
  return angle < plan.min || angle > plan.max ? 'outside' : 'within';
}

// Counting tolerance is an input-processing margin, not a clinical limit.
// Retain distinct endpoint zones, including for the smallest supported range.
export function kneeCountingRange(start, end) {
  return {start, end, tolerance: Math.min(3, Math.abs(start - end) * .15)};
}
