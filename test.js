const test = require("node:test"), assert = require("assert");
const { verify } = require("./engine");
test("removed validation is caught", () => assert.equal(verify(1000, -10).verdict, "UNREQUESTED"));
test("rounding change is caught", () => assert.equal(verify(999.99, 10).verdict, "UNREQUESTED"));
test("clean input passes", () => assert.equal(verify(1000, 10).verdict, "PASS"));
test("over 100% is uncertain", () => assert.equal(verify(1000, 150).verdict, "UNCERTAIN"));
