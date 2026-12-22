import assert from "node:assert/strict"
import {
  isAllowedPropertyMediaUrl,
  safeMailtoHref,
  safePropertyMediaUrl,
  safeTelHref,
  safeWhatsAppHref,
} from "../lib/security-validation.mjs"

const supabaseUrl = "https://sample-project.supabase.co"
const tests = [
  ["allows local demo media and approved Supabase storage media", () => {
    assert.equal(isAllowedPropertyMediaUrl("/mumbai-skyline-loop.mp4", supabaseUrl), true)
    assert.equal(safePropertyMediaUrl("https://sample-project.supabase.co/storage/v1/object/public/property-images/listing/front.webp", supabaseUrl), "https://sample-project.supabase.co/storage/v1/object/public/property-images/listing/front.webp")
    assert.equal(isAllowedPropertyMediaUrl("https://sample-project.supabase.co/storage/v1/object/sign/property-images/front.webp?token=test", supabaseUrl), true)
  }],
  ["rejects unsafe protocols, untrusted hosts, and non-storage paths", () => {
    for (const value of ["javascript:alert(1)", "data:image/svg+xml,anything", "http://sample-project.supabase.co/storage/v1/object/public/property-images/a.png", "https://evil.example/storage/v1/object/public/property-images/a.png", "https://sample-project.supabase.co.evil.example/storage/v1/object/public/property-images/a.png", "https://sample-project.supabase.co/avatar/a.png", "//evil.example/a.png", "\\\\evil.example\\a.png"]) {
      assert.equal(isAllowedPropertyMediaUrl(value, supabaseUrl), false, value)
    }
  }],
  ["rejects malformed phone values and normalizes existing display formatting", () => {
    assert.equal(safeTelHref("+91 99604 46476"), "tel:+919960446476")
    for (const value of ["javascript:12345678", "0912345678", "+12<script>", "+1234567", "+1234567890123456"]) assert.equal(safeTelHref(value), null, value)
  }],
  ["rejects malformed email values before creating mailto links", () => {
    assert.equal(safeMailtoHref("aarushreerealty@gmail.com"), "mailto:aarushreerealty@gmail.com")
    for (const value of ["javascript:alert(1)", "user@example", "user@@example.com", "<x>@example.com", "user@example.com?body=x", ".user@example.com", "user.@example.com", "user..part@example.com"]) assert.equal(safeMailtoHref(value), null, value)
  }],
  ["accepts valid WhatsApp numbers and encodes message text", () => {
    assert.equal(safeWhatsAppHref("919307186040", "Hello & welcome"), "https://wa.me/919307186040?text=Hello%20%26%20welcome")
    assert.equal(safeWhatsAppHref("+919307186040"), null)
    assert.equal(safeWhatsAppHref("9193<script>"), null)
  }],
  ["filters legacy media values without exposing records", () => {
    const legacyValues = ["/real-estate-hero.png", "https://sample-project.supabase.co/storage/v1/object/public/property-images/old/front.jpg", "http://untrusted.example/old.jpg", "javascript:alert(1)"]
    assert.deepEqual(legacyValues.map((value) => safePropertyMediaUrl(value, supabaseUrl)).filter(Boolean), ["/real-estate-hero.png", "https://sample-project.supabase.co/storage/v1/object/public/property-images/old/front.jpg"])
  }],
]

for (const [name, run] of tests) {
  run()
  process.stdout.write(`PASS ${name}\n`)
}
process.stdout.write(`${tests.length} focused validation tests passed.\n`)
