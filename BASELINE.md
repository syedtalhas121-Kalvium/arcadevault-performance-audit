# Baseline Performance Metrics – Retro Game High Score Wall

## Before Fixes

- Payload size: 331,857 bytes (324.08 KB; measured with curl against the unmodified `GET /api/scores` endpoint).

- Response time: 13.026 ms median across three local curl requests (measured with curl; individual runs were 10.545 ms, 13.026 ms, and 15.781 ms).

- API calls on mount: 2 requests to `GET /api/scores` (measured in a headless Chromium Network listener while React Strict Mode mounted the unmodified page).

- React commit duration (typing): 61.2 ms for the search update commit (measured with a temporary React Profiler wrapper around the unmodified `ScoreList`; the initial mount commit was 425.7 ms).

- DOM nodes (initial): 12,249 elements (measured with `document.querySelectorAll('*').length` in headless Chromium after the unmodified page loaded).

## After Fixes

- Payload size: 641 bytes (0.63 KB compressed transfer; measured with curl using `Accept-Encoding: gzip` against `GET /api/scores?page=1&limit=20`). The equivalent uncompressed JSON body was 2,135 bytes.

- Response time: 4.214 ms median across three local curl requests (individual runs were 5.087 ms, 4.046 ms, and 4.214 ms).

- API calls on mount: 1 request to `GET /api/scores?page=1&limit=20` (measured in headless Chromium after adding AbortController cleanup and canceling the first Strict Mode effect pass before it started a request).

- React commit duration (typing): 0.7 ms for the search update commit (measured with the same temporary React Profiler wrapper around the fixed `ScoreList`; the fixed initial mount commit was 79.1 ms).

- DOM nodes (initial): 829 elements (measured with `document.querySelectorAll('*').length` after the fixed page loaded 20 scores).

## Improvements Summary

- Payload reduced by 99.81%, from 331,857 bytes (324.08 KB) to 641 compressed bytes (0.63 KB). The uncompressed payload alone fell by 99.36%, from 331,857 bytes to 2,135 bytes, through pagination and field selection; gzip reduced the transferred representation further.

- Response time improved by 67.65%, from a 13.026 ms median to a 4.214 ms median in the same local environment.

- API calls reduced from 2 to 1 on mount, eliminating the duplicate Strict Mode request.

- Typing commit duration improved by 98.86%, from 61.2 ms to 0.7 ms after memoizing the search calculation and rendering only the first page.

- DOM node count reduced by 93.23%, from 12,249 to 829, because the page renders 20 records rather than all 305.

## Fix Evidence

The backend now accepts positive `page` and `limit` query parameters, applies Prisma `skip` and `take`, counts the full result set in parallel, and returns `total`, `page`, `limit`, `totalPages`, `hasNextPage`, and `hasPrevPage`. The list query uses a Prisma whitelist select containing only `id`, `game`, `player`, `score`, and `date`, so `strategyNote` never leaves the database for the list view. Express compression is enabled globally, and the measured response includes `Content-Encoding: gzip`.

The frontend passes an AbortController signal to Axios, clears the deferred Strict Mode request on cleanup, and keeps an empty effect dependency array for the one-time page load. The search filter is memoized with the complete dependency array `[scores, searchTerm]`. The delete handler uses `useCallback` with a functional state update, and `ScoreCard` uses `React.memo`, allowing unchanged cards to skip renders when a sibling is deleted.

## Measurement Notes

The measurements were collected from the provided SQLite seed containing 305 scores. Before-fix backend measurements used the unmodified endpoint without an `Accept-Encoding` header; after-fix measurements used the paginated endpoint with `Accept-Encoding: gzip`, matching the real browser transfer behavior. Frontend request count, DOM node count, and React commit duration were measured in headless Chromium against the same Vite development server and local machine. The temporary Profiler wrapper was removed after each measurement and is not part of the implementation.
