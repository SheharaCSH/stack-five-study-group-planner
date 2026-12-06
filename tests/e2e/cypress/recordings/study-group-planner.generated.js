describe("study-group-planner", () => {
  it("tests study-group-planner", () => {
    cy.viewport(1201, 827);
    cy.visit("https://stack-five-study-group-planner.onrender.com/signin");
    cy.get("header button:nth-of-type(1)").click();
    cy.get("#root > div > div button:nth-of-type(2)").click();
    cy.get("div.css-1muzjf8 button:nth-of-type(1)").click();
    cy.get("button:nth-of-type(3)").click();
    cy.get("#root > div > div button").click();
    cy.get("a").click();
    cy.get("#root > div > div button").click();
    cy.get("header button:nth-of-type(1)").click();
  });
});
//# recorderSourceMap=BCBDBEBFBGBHBIBJBKBLB
