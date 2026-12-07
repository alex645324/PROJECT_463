# Clinic Access Planner

I built this capstone to compare two ways of opening a limited number of clinics. The app assigns communities to the nearest open clinic and compares exact and greedy solutions by total visit-miles.

## Run the app

Open [Clinic Access Planner.html](Clinic%20Access%20Planner.html) in a browser. It runs offline with no installation. On GitHub, download the HTML file before opening it.

For a local web server, run `python3 -m http.server 8000 --directory dist` from the repository root and open `http://localhost:8000`. Change the scenario and number of clinics, then switch between plans to see the map and assignments update.

Run the verification with `node tests/verify.mjs`. After changing the browser source, regenerate the offline file with `node build-offline.mjs`.

## Submission files

- [Project report](REPORT.md)
- [Demonstration video](DEMO.mp4)
- [Source code](dist/)
- [Algorithm verification](tests/verify.mjs)

Both scenarios use fictional demand and grid distances.
