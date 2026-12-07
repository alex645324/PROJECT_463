# Clinic Access Planner

## 1. Description of the project

I chose clinic placement because opening even one clinic can change how far people in several communities need to travel. The planner accepts a scenario and a clinic budget. It compares two ways of choosing clinic sites, then shows the resulting travel assignments on a grid and in a table. A planner can switch between the two solutions and see the total weighted travel, average miles per visit, and farthest community distance.

## 2. Significance of the project

Travel is one part of the burden of getting care. I modeled this part with estimated visits so a site that saves a mile for many visits receives more credit than a site that saves a mile for only a few. The project combines a standard facility-location problem with a side-by-side comparison that shows how an early greedy choice can lead to more travel. The farthest-distance metric also helps reveal when a low total leaves one community with a longer trip.

## 3. Code structure

| File | Purpose |
| --- | --- |
| `dist/scenarios.mjs` | Defines community locations, visit weights, and candidate sites. |
| `dist/algorithms.mjs` | Builds the distance table, scores plans, and runs both searches. |
| `dist/app.mjs` | Connects the inputs to the algorithms and updates the map and tables. |
| `dist/index.html` and `dist/style.css` | Provide the interface and responsive layout. |
| `tests/verify.mjs` | Checks hand-calculated cases and independently verifies the exact minimum. |
| `build-offline.mjs` | Builds the standalone HTML from the browser source. |

I kept the search code separate from the page so it can be checked directly with Node.js. Selecting a different scenario or clinic budget recomputes both plans. Switching the map view displays the selected plan and the matching community assignments.

## 4. Algorithms

### Problem definition

The input includes `n` communities with integer grid locations and positive estimated visit counts, `m` candidate sites with grid locations, and an integer budget `k` from 1 to `m`. Every site has the same opening cost in this model, so the budget is a count of clinics. The output is a set of exactly `k` sites, the nearest selected site for each community, and the total visit-miles.

For two points, grid distance is `abs(x1 - x2) + abs(y1 - y2)`. For a chosen set of sites, each community contributes its visit count multiplied by its distance to the closest open site. The objective is to minimize the sum of those contributions. Candidate-list order breaks ties in community assignments and in each search's choice.

### Exact search

I used combinations to inspect every set of `k` sites once. The search builds each combination in increasing candidate order. It assigns every community to its closest site, scores the combination, and keeps the lowest score. Every feasible set appears in the search, so the lowest score is optimal for the model. Equal scores keep the first combination in candidate order.

### Greedy search

Greedy starts with no open sites. At each round, it tries adding each unused site to the current set. It keeps the addition with the lowest total travel, using candidate order for ties. Earlier choices stay in the set. This makes the method easy to explain, but an early choice can use up a slot that would be more valuable elsewhere.

### Time and space complexity

Both searches share an `n × m` distance table, built in `O(nm)` time and space. Scoring a plan with `j` clinics takes `O(nj)` time.

- Exact search scores C(m, k) combinations, where C(m, k) is the number of ways to choose k sites from m. Its time is `O(nm + C(m, k) × n × k)`. Beyond the distance table, it uses `O(n + k)` working space for the current set, recursive calls, and assignments.
- Greedy scores `km − k(k − 1)/2` trial plans. In round `j`, it considers `m − j + 1` sites. Scoring costs `O(nj)` per trial. Each trial also sorts up to `j` site indices, using the usual `O(j log(j + 1))` sort bound. Including the membership scans gives a time upper bound of `O(nm + mk²(n + log(k + 1)))`. Beyond the shared table, greedy uses `O(n + k)` working space for its plans and site lists, assuming a sort with up to linear auxiliary space.
- The number of plans checked measures search work. Scores with different clinic counts can take different amounts of time to compute.

## 5. Verification

### Hand calculation

The three-town corridor has sites A, B, and C at positions 0, 5, and 10, with communities at those locations. Estimated visits are 5, 1, and 5 respectively.

| Sites | West distance | Middle distance | East distance | Weighted total |
| --- | ---: | ---: | ---: | ---: |
| A | 0 | 5 | 10 | 55 |
| B | 5 | 0 | 5 | 50 |
| C | 10 | 5 | 0 | 55 |
| A and B | 0 | 0 | 5 | 25 |
| A and C | 0 | 5 | 0 | 5 |
| B and C | 5 | 0 | 0 | 25 |
| A, B, and C | 0 | 0 | 0 | 0 |

With two clinics, exact search checks all three pairs and picks A and C. The only remaining travel is 1 × 5 = 5 visit-miles for Midtown, which is assigned to A by the tie rule. Greedy picks B first because 50 is the best single-site score. Both possible additions produce 25, so it adds A. East Town then contributes 5 × 5 = 25 visit-miles.

### Code execution

The command `node tests/verify.mjs` passed for every supported clinic budget in both scenarios. The script checks the hand-calculated corridor results, tie handling, invalid budgets, plan sizes, assignments, and evaluation counts. A separate bit-mask enumeration scores the subsets independently and confirms each reported exact minimum.

## 6. Execution results and analysis

Totals are in visit-miles. Checks count the full or partial candidate plans scored by each algorithm.

| Scenario | Clinics | Exact sites | Exact total | Exact checks | Greedy sites | Greedy total | Greedy checks |
| --- | ---: | --- | ---: | ---: | --- | ---: | ---: |
| Regional district | 1 | B | 1,150 | 5 | B | 1,150 | 5 |
| Regional district | 2 | A, B | 870 | 10 | A, B | 870 | 9 |
| Regional district | 3 | A, B, D | 625 | 10 | A, B, D | 625 | 12 |
| Regional district | 4 | A, B, C, D | 495 | 5 | A, B, C, D | 495 | 14 |
| Regional district | 5 | A, B, C, D, E | 445 | 1 | A, B, C, D, E | 445 | 15 |
| Three-town corridor | 1 | B | 50 | 3 | B | 50 | 3 |
| Three-town corridor | 2 | A, C | 5 | 3 | A, B | 25 | 5 |
| Three-town corridor | 3 | A, B, C | 0 | 1 | A, B, C | 0 | 6 |

The regional district has 295 estimated visits. With two clinics, both searches reduce the total from 1,150 to 870 visit-miles, a reduction of about 24.3%. Opening a third clinic saves another 245 visit-miles. The fourth saves 130 and the fifth saves 50. This gives a planner a simple way to compare the benefit of each additional opening in this scenario.

Greedy matched the exact score at all five regional budgets, but the two-clinic corridor score was five times the exact score. Greedy checked more plans at several budgets because it worked through smaller partial plans, while exact search had few full combinations to inspect. When the budget equals the number of sites, exact search needs only one full plan. The main scaling advantage of greedy comes when the number of full combinations is large.

The model uses fictional visit counts and grid distances. It assumes equal opening costs, unlimited capacity at each clinic, and assignment to the nearest site. Real decisions would need road and transit travel times, capacity, costs, services, and demand data. A planner could use the total and farthest-distance metrics together to discuss tradeoffs. The objective does not enforce a maximum travel distance or prioritize a specific community.

## 7. Conclusion

I used exhaustive search to find the best clinic placement for each small scenario and used greedy search to see what happens when the algorithm commits to one site at a time. The corridor example was useful because the first choice looked good on its own, but it led to a worse pair. The project applied combinations, greedy decisions, complexity analysis, and verification with a hand-worked example. A practical extension would replace the grid distances with travel times and impose a capacity limit at each clinic.

## 8. AI usage

I supplied the assignment brief, the assignment style guide, and the GitHub destination. I used Codex extensively to choose and scope the clinic placement problem, draft the report, implement and check the JavaScript, and prepare the demonstration. The test results in the report came from executing the generated verification script. Codex also prepared the captions for the demonstration.
