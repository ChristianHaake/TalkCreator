// The drag-and-drop library injects its own <style> elements into the document and
// sets inline styles on its screen-reader helpers (announcement and hidden text).
// The CSP in public/_headers therefore allows exactly these: one static nonce for
// the injected style elements and one hash per inline style attribute.
// Both values are verified by src/shared/csp.test.ts.
export const STYLE_NONCE = "talkcreator-style-nonce";

export const INLINE_STYLE_HASHES = [
  // visually hidden announcement element
  "sha256-FaVXBOEmrTyainuqKct06ZhioexCnWrdLlbRXOH8ZyQ=",
  // display: none hidden text element
  "sha256-biLFinpqYMtWHmXfkA1BPeCY0/fNt46SAZ+BBk5YUog=",
] as const;
