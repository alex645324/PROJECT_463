import { solve } from './algorithms.mjs';
import { scenarios } from './scenarios.mjs';

const scenario = document.querySelector('#scenario');
const budget = document.querySelector('#budget');
const form = document.querySelector('form');
const canvas = document.querySelector('#map');
const context = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
if (Object.hasOwn(scenarios, params.get('scenario'))) scenario.value = params.get('scenario');
if (params.get('method') === 'greedy') form.elements.method.value = 'greedy';

function updateBudget(preferred) {
  const count = scenarios[scenario.value].sites.length;
  budget.replaceChildren(...Array.from({ length: count }, (_, i) => new Option(i + 1, i + 1)));
  budget.value = Math.max(1, Math.min(count, preferred));
}

function drawMap(data, plan) {
  // A two-times backing buffer keeps the CSS-scaled map readable.
  const width = 720;
  const height = 360;
  canvas.width = width * 2;
  canvas.height = height * 2;
  context.scale(2, 2);
  const x = point => 66 + point.x * 56;
  const y = point => 310 - point.y * 29;
  context.strokeStyle = '#cfddd5';
  context.lineWidth = 1;
  for (let column = 0; column <= 10; column += 1) {
    context.beginPath();
    context.moveTo(x({ x: column }), y({ y: 0 }));
    context.lineTo(x({ x: column }), y({ y: 10 }));
    context.stroke();
  }
  for (let row = 0; row <= 10; row += 1) {
    context.beginPath();
    context.moveTo(x({ x: 0 }), y({ y: row }));
    context.lineTo(x({ x: 10 }), y({ y: row }));
    context.stroke();
  }

  // Draw the same horizontal and vertical travel steps the algorithm scores.
  context.setLineDash([5, 4]);
  context.strokeStyle = '#547c6d';
  context.lineWidth = 2;
  data.communities.forEach((community, index) => {
    const site = data.sites[plan.assignments[index].site];
    context.beginPath();
    context.moveTo(x(community), y(community));
    context.lineTo(x(site), y(community));
    context.lineTo(x(site), y(site));
    context.stroke();
  });
  context.setLineDash([]);

  data.sites.forEach((site, index) => {
    const left = x(site) - 9;
    const top = y(site) - 9;
    context.fillStyle = plan.selection.includes(index) ? '#18765d' : '#fff';
    context.strokeStyle = '#35564b';
    context.fillRect(left, top, 18, 18);
    context.strokeRect(left, top, 18, 18);
  });

  context.font = '600 17px system-ui';
  context.textAlign = 'center';
  data.communities.forEach(community => {
    const sharesPoint = data.sites.some(site => site.x === community.x && site.y === community.y);
    const markerX = x(community) + (sharesPoint ? 13 : 0);
    const markerY = y(community) + (sharesPoint ? 9 : 0);
    context.fillStyle = '#434d7c';
    context.beginPath();
    context.arc(markerX, markerY, 6, 0, 2 * Math.PI);
    context.fill();
    context.fillStyle = '#172b28';
    context.fillText(community.name, x(community), y(community) - 16);
  });
}

function render() {
  const data = scenarios[scenario.value];
  const { exact, greedy, exactChecks, greedyChecks } = solve(data, Number(budget.value));
  const method = form.elements.method.value;
  const plan = method === 'exact' ? exact : greedy;
  const visits = data.communities.reduce((sum, community) => sum + community.weight, 0);
  const gap = greedy.total - exact.total;
  const format = new Intl.NumberFormat('en-US');

  function result(title, resultPlan, evaluations) {
    const names = resultPlan.selection.map(index => data.sites[index].name).join(' / ');
    const maxTravel = Math.max(...resultPlan.assignments.map(assignment => assignment.travel));
    return `<article class="result"><h3>${title}</h3>
      <p><strong class="score">${format.format(resultPlan.total)}</strong> visit-miles</p>
      <p>${names}</p>
      <p class="note">${(resultPlan.total / visits).toFixed(2)} miles per visit · ${maxTravel} miles farthest</p>
      <p class="note">${evaluations} plans checked</p></article>`;
  }

  // All scenario names and labels are supplied by the bundled data file.
  document.querySelector('#comparison').innerHTML =
    result('Exact', exact, exactChecks) + result('Greedy', greedy, greedyChecks) +
    `<p class="gap">${gap ? `Greedy adds ${format.format(gap)} visit-miles.` : 'Both plans have the same total travel.'}</p>`;
  document.querySelector('#assignments').innerHTML = plan.assignments.map((assignment, index) => {
    const community = data.communities[index];
    return `<tr><th scope="row">${community.name}</th><td>${format.format(community.weight)}</td>
      <td>${data.sites[assignment.site].name}</td><td>${assignment.travel}</td>
      <td>${format.format(assignment.weightedTravel)}</td></tr>`;
  }).join('');
  document.querySelector('#table-title').textContent =
    method === 'exact' ? 'Community assignments for the exact plan' : 'Community assignments for the greedy plan';
  drawMap(data, plan);
}

form.addEventListener('change', event => {
  if (event.target === scenario) updateBudget(Number(budget.value));
  render();
});

updateBudget(Number(params.get('clinics')) || 2);
render();
