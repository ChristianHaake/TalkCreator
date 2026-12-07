import { describe, expect, it } from "vitest";
import headers from "../../public/_headers?raw";
import { INLINE_STYLE_HASHES, STYLE_NONCE } from "./csp";

describe("content security policy", () => {
  it("allows the drag-and-drop style nonce", () => {
    expect(headers).toContain(`'nonce-${STYLE_NONCE}'`);
  });

  it("allows the inline style hashes of the screen-reader helpers", () => {
    for (const hash of INLINE_STYLE_HASHES) {
      expect(headers).toContain(`'${hash}'`);
    }
  });

  it("keeps inline styles otherwise blocked", () => {
    expect(headers).not.toContain("'unsafe-inline'");
  });
});
