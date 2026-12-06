# Change Log

Project change history. Formatting rules are defined in
[`docs/ai/changelog.md`](docs/ai/changelog.md).

## Version 0.0.0 - 2026-12-06

- Description: Kept tool details nested under their selected category and restored the category from shared tool links.
- Commit: `f15cdad`
- Status: `success`

## Version 0.0.0 - 2026-12-06

- Description: Added shareable URL paths for categories and other directory pages, including direct loads, history and older hash links.
- Commit: `be8c84c`
- Status: `success`

## Version 0.0.0 - 2026-12-04

- Description: Unified catalog, suggestion, and maintenance database access under DATABASE_URL. Added regression coverage for the shared connection.
- Commit: `82885cc`
- Status: `success`

## Version 0.0.0 - 2026-06-22

- Description: Added WaveSpeed AI to the live Neon tools directory under Ecosystem.
- Commit: `8314571`
- Status: `success`

## Version 0.0.0 - 2026-06-21

- Description: Simplified the README to describe the AIverse website without local setup or contributor instructions.
- Commit: `eb215b5`
- Status: `success`

## Version 0.0.0 - 2026-06-21

- Description: Replaced the generated Google AI Studio README with AIverse setup and build instructions.
- Commit: `8ac4024`
- Status: `success`

## Version 0.0.0 - 2026-06-21

- Description: Centralized AI project guidance under `docs/ai`, separated changelog instructions from project history, and moved loose test scripts into `tests/`.
- Commit: `4068602`
- Status: `success`

## 2026-04-24

### Data freshness and visibility fixes

- Updated `api/tools.js` to disable API caching with `Cache-Control: no-store` so new database rows are less likely to be hidden by cached responses.
- Updated `api/tools.js` to normalize tool rows before returning them to the frontend.
- Added fallback handling for missing or invalid `category`, `icon`, `pricing`, `tags`, `features`, and `links` values.
- Updated `api/tools.js` to order non-search results by `id DESC` so newly added rows appear earlier.

### Frontend refresh behavior

- Updated `App.tsx` so `/api/tools` requests use `fetch(..., { cache: 'no-store' })`.
- Updated `App.tsx` to clear stale error state before refetching tools.
- Updated `App.tsx` to refresh tool data when the window regains focus or the tab becomes visible again.
- Updated `App.tsx` to guard tag usage so rows with missing arrays do not break filtering logic.

### Dynamic categories

- Updated `App.tsx` to build the visible category list from both the hardcoded categories and categories discovered in database rows.
- Updated grouped category rendering in `App.tsx` so tools with new categories can still appear on the home page.
- Relaxed the category type in `types.ts` from a fixed union to `string` so database-driven categories are allowed.

### Verification status

- The original build verification was blocked by the sandbox.
