# 04. REGRESSION TEST RESULTS

| Check                            | Command                                                                              | Result             |
| -------------------------------- | ------------------------------------------------------------------------------------ | ------------------ |
| TypeScript Typecheck             | `npm run typecheck`                                                                  | **PASS**           |
| ESLint                           | `npm run lint`                                                                       | **PASS**           |
| Web Production Build             | `npm run build -w @nexora/web`                                                       | **PASS**           |
| Responsive & Catalog Vitest      | `npx vitest run tests/def_rt_07_responsive.test.tsx tests/gap_01_and_td_03.test.tsx` | **PASS (`5/5`)**   |
| Browser 11-Viewport Verification | Chromium (`http://localhost:5173/`)                                                  | **PASS (`11/11`)** |
