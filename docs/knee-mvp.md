# Single-exercise knee demonstration

Only seated knee bends are exposed. The camera uses a **forgiving demo movement counter**, not verified physiotherapy rep assessment. Existing geometry and older strict trackers remain available in source; the camera MVP now uses `LiberalKneeTracker` and `PartialKneePose`.

## Run the demo

1. Choose **Use demo settings**: 60°–180° demonstration warning envelope, five estimated reps. These values are not postoperative recommendations.
2. Start the camera with a side view. At least the knee and ankle or heel must be visible. The whole leg and body need not be visible.
3. After the countdown, move the lower leg and return. No position capture, exact endpoint or endpoint hold is required.

The demo detects a relative angular excursion of at least 12°, followed by a return within 40% of that excursion (minimum 4°). A cycle takes at least 500 ms. Movement may initially go in either direction. Smoothing and return-direction tracking reject small jitter and avoid double-counting the return. Occlusion up to 1.2 seconds preserves progress; longer loss resets an incomplete cycle. It cannot reliably count when both the ankle and heel, or the knee, are missing.

## Partial visibility and measurements

Full visible hip/knee/ankle observations still use the original `knee()` geometry. The demo accepts lower-confidence landmarks down to 0.25. If the ankle is missing, it can use the heel. If the hip is missing, it uses the last thigh direction or a seated horizontal reference. It locks to one leg instead of switching sides mid-cycle. Large angle discontinuities when the landmark source changes reset unfinished motion.

Partial/low-confidence observations are explicitly marked as estimates. The UI hides the numeric knee angle and says warning limits cannot be checked. Warning limits apply only to complete high-confidence observations. Demo movement counting is independent of those warning limits, so it must not be interpreted as a successful prescribed rep or safe form. Sessions that used partial estimates omit min/max knee angles and include `measurementKind: partial-view-motion` plus `rehab.countingMode: liberal-demo` in exports. They do not earn prescribed-session rewards.

## Verification

`npm test` includes continuous landmark sequences with no holds or calibration; missing hip, missing ankle and low-confidence cases; five-rep cycles; jitter and whole-body translation rejection; short/long occlusion; missing lower-leg landmarks; and double-count prevention in either initial direction. `npm run build` updates the checked-in distribution. Synthetic tests do not replace live camera verification on the demonstration device.
