const { defineConfig } = require('cypress');

// E2E test for the Study Group Planner.
// By default it runs against a local server (cd server && npm start, port 5000).
// To test another address, set CYPRESS_BASE_URL, for example:
//   CYPRESS_BASE_URL=https://stack-five-study-group-planner.onrender.com npx cypress run
module.exports = defineConfig({
  video: true, // saves an .mp4 of each run in cypress/videos
  e2e: {
    baseUrl: 'http://localhost:5000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    pageLoadTimeout: 120000, // the free Render instance can take about a minute to wake up
    defaultCommandTimeout: 10000,
  },
});
