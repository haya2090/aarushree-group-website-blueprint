import assert from "node:assert/strict"
import { hasExpectedContentType, hasTrustedOrigin, normalizedHttpOrigin } from "../lib/csrf-validation.mjs"

const trustedOrigin = "https://aarushree.example"
const tests = [
  ["accepts the exact configured HTTPS origin", () => {
    assert.equal(hasTrustedOrigin(trustedOrigin, trustedOrigin), true)
  }],
  ["rejects cross-origin, missing, null, and malformed Origin values", () => {
    for (const origin of ["https://evil.example", "https://aarushree.example.evil.example", "http://aarushree.example", null, "null", "not-an-origin"]) {
      assert.equal(hasTrustedOrigin(origin, trustedOrigin), false, String(origin))
    }
  }],
  ["rejects userinfo, raw paths, query, fragment, and malformed ports", () => {
    for (const value of [
      "https://user@aarushree.example",
      "https://@aarushree.example",
      "https://aarushree.example/path",
      "https://aarushree.example/path/..",
      "https://aarushree.example?next=/",
      "https://aarushree.example#section",
      "https://aarushree.example:bad",
      "https://aarushree.example:",
      "https://aarushree.example:65536",
      "javascript:alert(1)",
      " ",
    ]) {
      assert.equal(normalizedHttpOrigin(value), null, value)
    }
  }],
  ["accepts valid canonical HTTP and HTTPS origins and requires HTTPS in production", () => {
    assert.equal(normalizedHttpOrigin("http://localhost:3000"), "http://localhost:3000")
    assert.equal(normalizedHttpOrigin("https://aarushree.example"), "https://aarushree.example")
    assert.equal(normalizedHttpOrigin("https://aarushree.example", true), "https://aarushree.example")
    assert.equal(normalizedHttpOrigin("http://aarushree.example", true), null)
  }],
  ["accepts JSON with optional parameters and rejects form encodings", () => {
    assert.equal(hasExpectedContentType("application/json", "json"), true)
    assert.equal(hasExpectedContentType("application/json; charset=utf-8", "json"), true)
    for (const value of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data; boundary=test", null]) {
      assert.equal(hasExpectedContentType(value, "json"), false, String(value))
    }
  }],
  ["accepts multipart only for the upload route body kind", () => {
    assert.equal(hasExpectedContentType("multipart/form-data; boundary=----test", "multipart"), true)
    assert.equal(hasExpectedContentType("application/json", "multipart"), false)
    assert.equal(hasExpectedContentType("text/plain", "multipart"), false)
  }],
]

for (const [name, run] of tests) {
  run()
  process.stdout.write(`PASS ${name}\n`)
}
process.stdout.write(`${tests.length} focused CSRF tests passed.\n`)
