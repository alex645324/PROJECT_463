const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function solve({ communities, sites }, clinicCount) {
  if (!Number.isInteger(clinicCount) || clinicCount < 1 || clinicCount > sites.length) {
    throw new RangeError('Choose between one and the number of available sites.');
  }

  // Share one distance table across both searches and the final assignments.
  const distances = communities.map(community => sites.map(site => distance(community, site)));

  function evaluate(selection) {
    let total = 0;
    const assignments = distances.map((row, index) => {
      let nearest = selection[0];
      for (const site of selection) {
        if (row[site] < row[nearest]) nearest = site;
      }
      const travel = row[nearest];
      const weightedTravel = travel * communities[index].weight;
      total += weightedTravel;
      return { site: nearest, travel, weightedTravel };
    });
    return { selection, assignments, total };
  }

  let exact;
  let exactChecks = 0;

  // Visit each size-k combination once, in candidate-list order.
  function enumerate(selection, start) {
    if (selection.length === clinicCount) {
      const plan = evaluate(selection);
      exactChecks += 1;
      if (!exact || plan.total < exact.total) exact = { ...plan, selection: [...selection] };
      return;
    }

    const lastStart = sites.length - (clinicCount - selection.length);
    for (let site = start; site <= lastStart; site += 1) {
      selection.push(site);
      enumerate(selection, site + 1);
      selection.pop();
    }
  }

  enumerate([], 0);

  // Greedy keeps each previous pick and adds the best available site.
  let greedy;
  let greedyChecks = 0;
  const greedyOrder = [];
  for (let round = 0; round < clinicCount; round += 1) {
    let best;
    let added;
    for (let site = 0; site < sites.length; site += 1) {
      if (greedyOrder.includes(site)) continue;
      const plan = evaluate([...greedyOrder, site].sort((a, b) => a - b));
      greedyChecks += 1;
      if (!best || plan.total < best.total) {
        best = plan;
        added = site;
      }
    }
    greedyOrder.push(added);
    greedy = best;
  }

  return { exact, greedy, exactChecks, greedyChecks, greedyOrder };
}
