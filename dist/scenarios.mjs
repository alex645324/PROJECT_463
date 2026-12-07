export const scenarios = {
  district: {
    name: 'Regional district',
    communities: [
      { name: 'Westfield', x: 1, y: 5, weight: 55 },
      { name: 'Pine Ridge', x: 2, y: 8, weight: 30 },
      { name: 'Central', x: 5, y: 5, weight: 80 },
      { name: 'Southbank', x: 5, y: 2, weight: 40 },
      { name: 'Eastgate', x: 9, y: 6, weight: 65 },
      { name: 'Lakeside', x: 10, y: 2, weight: 25 },
    ],
    sites: [
      { name: 'A · Library', x: 2, y: 5 },
      { name: 'B · Civic Center', x: 5, y: 6 },
      { name: 'C · Market', x: 8, y: 5 },
      { name: 'D · Transit Hub', x: 6, y: 2 },
      { name: 'E · East Park', x: 10, y: 4 },
    ],
  },
  corridor: {
    name: 'Three-town corridor',
    communities: [
      { name: 'West Town', x: 0, y: 5, weight: 5 },
      { name: 'Midtown', x: 5, y: 5, weight: 1 },
      { name: 'East Town', x: 10, y: 5, weight: 5 },
    ],
    sites: [
      { name: 'A · West', x: 0, y: 5 },
      { name: 'B · Middle', x: 5, y: 5 },
      { name: 'C · East', x: 10, y: 5 },
    ],
  },
};
