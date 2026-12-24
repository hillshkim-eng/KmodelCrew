import { describe, expect, it } from "vitest";
import { cloneData, withDelay } from "./utils";

describe("query utils", () => {
  it("cloneData creates a deep copy", () => {
    const source = {
      nested: { value: 1 },
      list: [1, 2, 3],
    };

    const cloned = cloneData(source);
    cloned.nested.value = 99;
    cloned.list.push(4);

    expect(source.nested.value).toBe(1);
    expect(source.list).toEqual([1, 2, 3]);
    expect(cloned).toEqual({
      nested: { value: 99 },
      list: [1, 2, 3, 4],
    });
  });

  it("withDelay resolves input value", async () => {
    await expect(withDelay("ok")).resolves.toBe("ok");
    await expect(withDelay({ id: 1 })).resolves.toEqual({ id: 1 });
  });
});
