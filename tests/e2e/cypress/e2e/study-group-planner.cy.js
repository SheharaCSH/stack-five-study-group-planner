// E2E test of the Study Group Planner: the main user flow in a real browser.
// Sign up -> sign in -> create, edit and delete a study group -> Users page
// -> My Profile -> sign out. The test account is deleted at the end (after()),
// so a run leaves no data behind.

const user = {
  name: 'Mango',
  email: 'mango@example.com',
  password: `Mango-${Date.now()}`, // new password every run, used only for this test account
};
const groupName = 'JavaScript Study';
const editedName = 'JavaScript Study - Week 13';

describe('Study Group Planner E2E', () => {
  it('signs up, signs in, creates / edits / deletes a group and signs out', () => {
    cy.viewport(1280, 800);

    // 1. Home page, signed out
    cy.visit('/');
    cy.contains('h1', 'Study Group Planner').should('be.visible');
    cy.contains('Please sign in to see your study groups.').should('be.visible');

    // 2. Sign Up (linked from the Sign In page)
    cy.get('header').contains('button', 'Sign In').click();
    cy.location('pathname').should('eq', '/signin');
    cy.contains('a', 'Sign Up').click();
    cy.location('pathname').should('eq', '/signup');
    cy.get('#name').type(user.name);
    cy.get('#email').type(user.email);
    cy.get('#password').type(user.password, { log: false });
    cy.contains('button', 'Sign Up').click();
    cy.contains('New account successfully created').should('be.visible');
    cy.get('[role=dialog]').contains('button', 'Sign In').click();

    // 3. Sign In: the menu changes to Users, My Profile and Sign Out
    cy.location('pathname').should('eq', '/signin');
    cy.get('#email').type(user.email);
    cy.get('#password').type(user.password, { log: false });
    cy.get('.MuiCard-root').contains('button', 'Sign In').click();
    cy.location('pathname').should('eq', '/');
    cy.get('header').within(() => {
      cy.contains('button', 'Users').should('be.visible');
      cy.contains('button', 'My Profile').should('be.visible');
      cy.contains('button', 'Sign Out').should('be.visible');
    });
    cy.contains("You haven't joined any study groups yet.").should('be.visible');
    cy.screenshot('01-signed-in-home');

    // 4. Create a study group
    cy.contains('[role=tab]', 'View Groups').click();
    cy.contains('button', 'New Group').click();
    cy.contains('[role=dialog]', 'Create a New Study Group').within(() => {
      cy.get('input[name=name]').type(groupName);
      cy.get('input[name=course]').type('COMP229');
      cy.get('textarea[name=description]').type('Review for the React quiz');
      cy.get('input[name=location]').type('Library Room 2');
      cy.get('input[name=maxMembers]').clear().type('5');
      cy.contains('button', 'Create Group').click();
    });
    cy.contains('Study group created successfully!').should('be.visible');
    cy.contains('.MuiCard-root', groupName).should('contain', 'Created by you'); // shown in My Groups
    cy.screenshot('02-group-created');

    // 5. Edit the group
    cy.contains('.MuiCard-root', groupName).click();
    cy.get('[role=dialog]').contains('button', 'Edit').click();
    // After saving, the page reloads the group list. If the details window is closed
    // before the list arrives, the page opens it again (bug UI-05 in docs/test-cases.md),
    // so the test waits for the reload first.
    cy.intercept('GET', '/api/groups').as('reloadGroups');
    cy.contains('[role=dialog]', 'Edit Study Group').within(() => {
      cy.get('input[name=name]').clear().type(editedName);
      cy.contains('button', 'Save Changes').click();
    });
    cy.contains('Study group updated successfully!').should('be.visible');
    cy.wait('@reloadGroups');
    cy.get('[role=dialog]').contains('button', 'Close').click();
    cy.get('[role=dialog]').should('not.exist');
    cy.contains('.MuiCard-root', editedName).should('be.visible');
    cy.screenshot('03-group-edited');

    // 6. Delete the group
    cy.contains('.MuiCard-root', editedName).click();
    cy.get('[role=dialog]').contains('button', 'Delete').click();
    cy.contains('[role=dialog]', 'Delete Study Group?').contains('button', 'Delete').click();
    cy.contains('Study group deleted successfully!').should('be.visible');
    cy.contains(editedName).should('not.exist');
    cy.contains("You haven't joined any study groups yet.").should('be.visible');

    // 7. Users page lists the new user (names only, no emails)
    cy.get('header').contains('button', 'Users').click();
    cy.location('pathname').should('eq', '/users');
    cy.contains('All Users').should('be.visible');
    cy.contains(user.name).should('be.visible');
    cy.contains(user.email).should('not.exist');
    cy.screenshot('04-users-page');

    // 8. My Profile shows the account details
    cy.get('header').contains('button', 'My Profile').click();
    cy.location('pathname').should('match', /^\/user\//);
    cy.contains(user.name).should('be.visible');
    cy.contains(user.email).should('be.visible');

    // 9. Sign Out
    cy.get('header').contains('button', 'Sign Out').click();
    cy.location('pathname').should('eq', '/');
    cy.get('header').contains('button', 'Sign In').should('be.visible');
    cy.contains('Please sign in to see your study groups.').should('be.visible');
    cy.screenshot('05-signed-out');
  });

  // Clean-up: delete the test account through the API (also deletes its groups).
  after(() => {
    cy.request({
      method: 'POST',
      url: '/api/auth/login',
      body: { email: user.email, password: user.password },
      failOnStatusCode: false,
      log: false,
    }).then((res) => {
      if (res.body && res.body.token) {
        cy.request({
          method: 'DELETE',
          url: '/api/auth/me',
          headers: { Authorization: `Bearer ${res.body.token}` },
        });
      }
    });
  });
});
