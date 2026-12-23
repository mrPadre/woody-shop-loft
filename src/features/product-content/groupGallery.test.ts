import assert from "node:assert/strict";
import { test } from "node:test";
import { groupGallery } from "./groupGallery";

test("gallery layouts for zero to twelve photos", () => {
  const layouts = [
    [], [1], [2], [3], [4], [5],
    [3, 3], [4, 3], [5, 3], [5, 4], [5, 5],
    [5, 3, 3], [5, 4, 3],
  ];
  layouts.forEach((expected, count) => {
    const groups = groupGallery(Array.from({ length: count }));
    assert.deepEqual(groups.map((group) => group.length), expected, `count=${count}`);
  });
});

test("preserves order and avoids sparse final groups in long galleries", () => {
  for (let count = 3; count <= 200; count++) {
    const photos = Array.from({ length: count }, (_, index) => index);
    const groups = groupGallery(photos);
    assert.deepEqual(groups.flat(), photos);
    assert.equal(groups.length, Math.ceil(count / 5));
    assert.ok(groups.every((group) => group.length >= 3 && group.length <= 5));
  }
});
