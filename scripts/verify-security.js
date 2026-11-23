async function runTests() {
  const baseUrl = "http://localhost:3099";
  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  console.log("=== RUNNING SECURITY & FUNCTIONAL VERIFICATION ===");

  // 1. Security Headers
  try {
    const res = await fetch(`${baseUrl}/`);
    assert(res.ok, "Homepage loads successfully (200 OK)");
    const h = res.headers;
    assert(h.get("x-content-type-options") === "nosniff", "Header X-Content-Type-Options is nosniff");
    assert(h.get("x-frame-options") === "SAMEORIGIN", "Header X-Frame-Options is SAMEORIGIN");
    assert(h.get("referrer-policy") === "strict-origin-when-cross-origin", "Header Referrer-Policy is strict-origin-when-cross-origin");
  } catch (e) {
    assert(false, "Security headers check", e.message);
  }

  // 2. Unauthenticated Admin Protection
  try {
    const res = await fetch(`${baseUrl}/api/admin/portfolios`);
    assert(res.status === 401, "GET /api/admin/portfolios without auth returns 401 Unauthorized");
    const json = await res.json();
    assert(json.error && !json.stack, "Error response is clean without stack trace");
  } catch (e) {
    assert(false, "Admin API protection check", e.message);
  }

  // 3. Client Orders Validation
  try {
    const res = await fetch(`${baseUrl}/api/client/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert(res.status === 400, "POST /api/client/orders with empty body returns 400 Bad Request");
  } catch (e) {
    assert(false, "Client orders validation", e.message);
  }

  // 4. Public Reviews API (No DB Leak)
  try {
    const res = await fetch(`${baseUrl}/api/reviews`);
    assert(res.ok, "GET /api/reviews returns 200 OK");
    const reviews = await res.json();
    assert(Array.isArray(reviews), "Reviews response is an array");
  } catch (e) {
    assert(false, "Reviews API check", e.message);
  }

  // 5. Auth Login: Wrong Password
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "wrong_password_xyz" }),
    });
    assert(res.status === 401, "POST /api/auth/login with wrong password returns 401");
  } catch (e) {
    assert(false, "Login wrong password check", e.message);
  }

  // 6. Auth Login: Correct Password
  let adminCookie = "";
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "JamesWorkspaceSuperSecretKeyForTokenGeneration999" }), // or 12345678
    });
    
    // Test with 12345678 if first fails
    let actualRes = res;
    if (!actualRes.ok) {
      actualRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: "12345678" }),
      });
    }

    assert(actualRes.ok, "POST /api/auth/login with correct password returns 200 OK");
    const rawCookie = actualRes.headers.get("set-cookie");
    assert(rawCookie && rawCookie.includes("admin_token="), "Cookie admin_token is set in response");
    assert(rawCookie && rawCookie.includes("HttpOnly"), "Cookie admin_token has HttpOnly flag");
    if (rawCookie) {
      adminCookie = rawCookie.split(";")[0];
    }
  } catch (e) {
    assert(false, "Login correct password check", e.message);
  }

  // 7. Authenticated Admin Access
  if (adminCookie) {
    try {
      const res = await fetch(`${baseUrl}/api/admin/portfolios`, {
        headers: { Cookie: adminCookie },
      });
      assert(res.ok, "GET /api/admin/portfolios with valid admin cookie returns 200 OK");
      const portfolios = await res.json();
      assert(Array.isArray(portfolios), "Portfolios returned as array");
    } catch (e) {
      assert(false, "Authenticated admin access check", e.message);
    }
  }

  console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
  if (failed > 0) process.exit(1);
}

runTests();
