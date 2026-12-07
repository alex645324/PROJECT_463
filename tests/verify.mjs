import assert from 'node:assert/strict';
import { solve } from '../dist/algorithms.mjs';
import { scenarios } from '../dist/scenarios.mjs';

const corridor = scenarios.corridor;
const oneClinic = solve(corridor, 1);
assert.deepEqual(oneClinic.exact.selection, [1]);
assert.equal(oneClinic.exact.total, 50);
assert.equal(oneClinic.greedy.total, 50);

const twoClinics = solve(corridor, 2);
assert.deepEqual(twoClinics.exact.selection, [0, 2]);
assert.deepEqual(twoClinics.greedyOrder, [1, 0]);
assert.equal(twoClinics.exact.total, 5);
assert.equal(twoClinics.greedy.total, 25);
assert.deepEqual(twoClinics.exact.assignments.map(assignment => assignment.site), [0, 0, 2]);
assert.equal(solve(corridor, 3).exact.total, 0);
for (const count of [0, 4, 1.5]) assert.throws(() => solve(corridor, count), RangeError);

// Independently score every subset using bit masks and Math.min.
function verifyOptimum(data, count) {
  let minimum = Infinity;
  let combinations = 0;
  for (let mask = 1; mask < (1 << data.sites.length); mask += 1) {
    const sites = data.sites.filter((site, index) => mask & (1 << index));
    if (sites.length !== count) continue;
    combinations += 1;
    const total = data.communities.reduce((sum, community) => {
      const nearest = Math.min(...sites.map(site =>
        Math.abs(community.x - site.x) + Math.abs(community.y - site.y)));
      return sum + nearest * community.weight;
    }, 0);
    minimum = Math.min(total, minimum);
  }
  return { minimum, combinations };
}

for (const [scenario, data] of Object.entries(scenarios)) {
  let previous = Infinity;
  for (let count = 1; count <= data.sites.length; count += 1) {
    const { exact, greedy, exactChecks, greedyChecks } = solve(data, count);
    const { minimum, combinations } = verifyOptimum(data, count);
    assert.equal(exact.total, minimum);
    assert.equal(exactChecks, combinations);
    assert.equal(greedyChecks, count * data.sites.length - count * (count - 1) / 2);
    assert.ok(exact.total <= greedy.total);
    assert.ok(exact.total <= previous);
    previous = exact.total;
    for (const plan of [exact, greedy]) {
      assert.equal(new Set(plan.selection).size, count);
      assert.equal(plan.assignments.reduce((sum, item) => sum + item.weightedTravel, 0), plan.total);
      assert.ok(plan.assignments.every(item => plan.selection.includes(item.site)));
    }
    const describe = plan => plan.selection.map(index => data.sites[index].name[0]).join('') + '/' + plan.total;
    console.log(`${scenario} k=${count}: exact ${describe(exact)} (${exactChecks}), greedy ${describe(greedy)} (${greedyChecks})`);
  }
}

console.log('All verification checks passed.');
