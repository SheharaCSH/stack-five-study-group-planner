// Navigation test made with the "AI cypress" method from class.
//
// 1. Recorded on the live site in Chrome DevTools > Recorder
//    -> cypress/recordings/study-group-planner.json
// 2. Converted with: npx @cypress/chrome-recorder cypress/recordings/study-group-planner.json
//    (raw output kept in cypress/recordings/study-group-planner.generated.js)
// 3. Edited so it runs reliably:
//    - buttons are found by their text: the recorded "div.css-1muzjf8 ..." class changes
//      with every build, and "button:nth-of-type(3)" matched more than one button
//    - should() checks what the visitor sees after every click
// No account is created: Sign In and Sign Up are clicked with empty fields.

describe('study-group-planner (recorded)', () => {
  it('visits Home, both group tabs, Sign In and Sign Up', () => {
    cy.viewport(1201, 827);
    cy.visit('/signin');

    // Home
    cy.get('header').contains('button', 'Home').click();
    cy.location('pathname').should('eq', '/');

    // View Groups tab, then back to My Groups
    cy.contains('[role=tab]', 'View Groups').click();
    cy.contains('Available Study Groups').should('be.visible');
    cy.contains('[role=tab]', 'My Groups').click();
    cy.contains('Please sign in to see your study groups.').should('be.visible');

    // Sign In with empty fields shows an error and stays on /signin
    cy.get('header').contains('button', 'Sign In').click();
    cy.location('pathname').should('eq', '/signin');
    cy.get('.MuiCard-root').contains('button', 'Sign In').click();
    cy.contains('Invalid email or password').should('be.visible');
    cy.location('pathname').should('eq', '/signin');

    // Sign Up with empty fields shows an error (no account is created)
    cy.contains('a', 'Sign Up').click();
    cy.location('pathname').should('eq', '/signup');
    cy.contains('button', 'Sign Up').click();
    cy.contains('Password must be at least 6 characters').should('be.visible');

    // Back to Home
    cy.get('header').contains('button', 'Home').click();
    cy.location('pathname').should('eq', '/');
  });
});
