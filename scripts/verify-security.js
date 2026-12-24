require("./_load-env")();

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

  // 1. Public Pages & Security Headers
  const publicRoutes = ["/", "/portfolio", "/portfolio/excel-models", "/blog", "/contact", "/client", "/admin/login"];
  for (const route of publicRoutes) {
    try {
      const res = await fetch(`${baseUrl}${route}`);
      assert(res.ok, `GET ${route} loads successfully (200 OK)`, `status=${res.status}`);
      if (route === "/") {
        const h = res.headers;
        assert(h.get("x-content-type-options") === "nosniff", "Header X-Content-Type-Options is nosniff");
        assert(h.get("x-frame-options") === "SAMEORIGIN", "Header X-Frame-Options is SAMEORIGIN");
        assert(h.get("referrer-policy") === "strict-origin-when-cross-origin", "Header Referrer-Policy is strict-origin-when-cross-origin");
      }
    } catch (e) {
      assert(false, `GET ${route} check`, e.message);
    }
  }

  // 2. Unauthenticated Admin Protection (Middleware & APIs)
  try {
    const dashRes = await fetch(`${baseUrl}/admin/dashboard`, { redirect: "manual" });
    assert(dashRes.status >= 300 && dashRes.status < 400, "GET /admin/dashboard without auth redirects to login");

    const blogAdminRes = await fetch(`${baseUrl}/admin/blog`, { redirect: "manual" });
    assert(blogAdminRes.status >= 300 && blogAdminRes.status < 400, "GET /admin/blog without auth redirects to login");

    const portApi = await fetch(`${baseUrl}/api/admin/portfolios`);
    assert(portApi.status === 401, "GET /api/admin/portfolios without auth returns 401 Unauthorized");
    const json = await portApi.json();
    assert(json.error && !json.stack, "Error response is clean without stack trace");

    const postsApi = await fetch(`${baseUrl}/api/admin/posts`);
    assert(postsApi.status === 401, "GET /api/admin/posts without auth returns 401 Unauthorized");
  } catch (e) {
    assert(false, "Admin protection check", e.message);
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
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      throw new Error("Missing ADMIN_PASSWORD in environment or .env");
    }
    const actualRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: adminPassword }),
    });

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

  // 7. Authenticated Admin Access & Order Privacy Guard Lifecycle
  if (adminCookie) {
    let tempOrderId = null;
    try {
      const res = await fetch(`${baseUrl}/api/admin/portfolios`, {
        headers: { Cookie: adminCookie },
      });
      assert(res.ok, "GET /api/admin/portfolios with valid admin cookie returns 200 OK");
      const portfolios = await res.json();
      assert(Array.isArray(portfolios), "Portfolios returned as array");

      const postsRes = await fetch(`${baseUrl}/api/admin/posts`, {
        headers: { Cookie: adminCookie },
      });
      assert(postsRes.ok, "GET /api/admin/posts with valid admin cookie returns 200 OK");

      // Create temporary order to verify orderCode lookup + fileLink protection
      const createRes = await fetch(`${baseUrl}/api/admin/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          displayName: "__VerificationTestCustomer__",
          phone: "0990009999",
          title: "__SecurityVerificationOrder__",
          totalPrice: 500,
        }),
      });
      assert(createRes.status === 201, "POST /api/admin/orders creates test order with orderCode");
      const createdOrder = await createRes.json();
      tempOrderId = createdOrder.id;
      assert(Boolean(createdOrder.orderCode && createdOrder.orderCode.startsWith("HW-")), "Generated orderCode starts with HW-");

      // Pre-set fileLink while PENDING_DEPOSIT
      await fetch(`${baseUrl}/api/admin/orders/${tempOrderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          status: "PENDING_DEPOSIT",
          fileLink: "https://example.com/secret-draft-file",
        }),
      });

      // Lookup as client via orderCode -> fileLink MUST be null while PENDING_DEPOSIT
      const clientRes1 = await fetch(`${baseUrl}/api/client/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: createdOrder.orderCode }),
      });
      const clientOrders1 = await clientRes1.json();
      assert(clientOrders1.length === 1 && clientOrders1[0].fileLink === null, "Client lookup hides fileLink before DELIVERED");

      // Lookup by nickname -> MUST return [] (privacy guard)
      const clientNickRes = await fetch(`${baseUrl}/api/client/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "__VerificationTestCustomer__" }),
      });
      const nickOrders = await clientNickRes.json();
      assert(Array.isArray(nickOrders) && nickOrders.length === 0, "Client lookup blocks bare displayName guessing");

      // Mark DELIVERED -> fileLink is now exposed
      await fetch(`${baseUrl}/api/admin/orders/${tempOrderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({
          status: "DELIVERED",
          fileLink: "https://example.com/secret-draft-file",
        }),
      });
      const clientRes2 = await fetch(`${baseUrl}/api/client/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "0990009999" }),
      });
      const clientOrders2 = await clientRes2.json();
      assert(clientOrders2.length === 1 && clientOrders2[0].fileLink === "https://example.com/secret-draft-file", "Client lookup by phone reveals fileLink when DELIVERED");
    } catch (e) {
      assert(false, "Authenticated admin & order privacy check", e.message);
    } finally {
      if (tempOrderId) {
        await fetch(`${baseUrl}/api/admin/orders/${tempOrderId}`, {
          method: "DELETE",
          headers: { Cookie: adminCookie },
        });
      }
      // Clean up the temporary verification customer so no orphan rows accumulate
      try {
        const { PrismaClient } = require("@prisma/client");
        const prisma = new PrismaClient();
        await prisma.customer.deleteMany({
          where: {
            displayName: "__VerificationTestCustomer__",
            phone: "0990009999",
            orders: { none: {} },
          },
        });
        await prisma.$disconnect();
      } catch {
        // Ignore if Prisma cleanup isn't reachable
      }
    }

    // 8. Logout clears cookie
    try {
      const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });
      assert(logoutRes.ok, "POST /api/auth/logout returns 200 OK");
      const setCookie = logoutRes.headers.get("set-cookie");
      assert(Boolean(setCookie && setCookie.includes("Max-Age=0")), "Logout clears admin_token cookie with Max-Age=0");
    } catch (e) {
      assert(false, "Logout check", e.message);
    }
  }

  console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
  if (failed > 0) process.exit(1);
}

runTests();
