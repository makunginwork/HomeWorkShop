import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SignJWT, jwtVerify } from "jose";

describe("Admin Stateless JWT Auth Contract (jose HS256)", () => {
  const secretStr = "unit-test-super-secret-jwt-key-32bytes!!";
  const secretBytes = new TextEncoder().encode(secretStr);

  it("signs and verifies a valid HS256 admin JWT token", async () => {
    const token = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secretBytes);

    const { payload } = await jwtVerify(token, secretBytes);
    assert.equal(payload.role, "admin");
    assert.ok(typeof payload.iat === "number");
    assert.ok(typeof payload.exp === "number");
  });

  it("rejects tokens signed with a different secret", async () => {
    const wrongSecret = new TextEncoder().encode("wrong-secret-key-for-tamper-test!!");
    const token = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(wrongSecret);

    await assert.rejects(() => jwtVerify(token, secretBytes));
  });

  it("rejects tampered payloads and malformed JWT strings", async () => {
    const token = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secretBytes);

    const parts = token.split(".");
    const tampered = `${parts[0]}.${parts[1]}x.${parts[2]}`;

    await assert.rejects(() => jwtVerify(tampered, secretBytes));
    await assert.rejects(() => jwtVerify("not.a.valid.jwt", secretBytes));
    await assert.rejects(() => jwtVerify("", secretBytes));
  });

  it("rejects expired JWT tokens", async () => {
    const expiredToken = await new SignJWT({ role: "admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
      .sign(secretBytes);

    await assert.rejects(() => jwtVerify(expiredToken, secretBytes));
  });
});
