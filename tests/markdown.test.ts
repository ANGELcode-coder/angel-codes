import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { stripMarkdown } from "../src/lib/markdown";

describe("stripMarkdown", () => {
  test("keeps underscores inside snake_case words", () => {
    assert.equal(
      stripMarkdown("Use contact_rate_limit and snake_case names."),
      "Use contact_rate_limit and snake_case names."
    );
  });

  test("still strips markdown emphasis markers", () => {
    assert.equal(stripMarkdown("Read _this_ and **that**."), "Read this and that.");
  });
});
