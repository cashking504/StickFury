# Smooth motion preview (no production changes)

Base: PR #25 e1ee7e2731b87d6076090fd4cdf4198c9f496121. Open smooth-review.html in a static preview; the production index.html is unchanged.

- The simulation still executes exactly the original 60 Hz update code. Rendering uses a previous-step snapshot plus the remaining accumulator fraction for player, camera, gait phase, monster and projectile positions. Rendering restores original object references and timing even on error. Enemy identity is retained for the read-only attack observer. Large discontinuities, resets, and cross-wave transitions are not interpolated.
- Performance mode avoids duplicate draws at high refresh rates; other quality modes keep full RAF drawing. Adaptive rendering now measures actual paint intervals and CPU paint time, lowers render backing resolution when consistently late, and increases it more conservatively. Original HD sprites and walking renderer are unchanged. A trial cached limb renderer was rejected because it benchmarked slower in native canvas.
- Trade-off: interpolation intentionally displays positions up to one fixed tick behind (at most ~16.7 ms). 60 Hz is the performance-mode paint target, not a device performance claim.

Validation: 8/8 smooth frame/identity/pacing checks; 19/19 pointer/input and frame loop checks; 39/39 species checks; campaign VM suite no failures. Original update, hero renderer and artwork/walk blobs unchanged. Local VM tests only; no real iPhone/browser performance benchmark. No production changes, merge or deployment authorization. Owner-only playtest updated independently.

Run: node tests/smooth-motion-test.cjs smooth-review.html
