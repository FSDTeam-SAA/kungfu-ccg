/** @jest-environment node */
import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { proxy } from "@/proxy";

jest.mock("next-auth/jwt", () => ({ getToken: jest.fn() }));
const token = {
  id: "user-1",
  name: "User",
  email: "user@example.com",
  image: "",
  role: "USER",
  accessToken: "access-token",
  refreshToken: "refresh-token",
  accessTokenExpires: Date.now() + 3600000,
};
const mockedGetToken = jest.mocked(getToken);
afterEach(() => jest.resetAllMocks());

test("production pages have unique nonces and forbid injected inline scripts", async () => {
  const first = await proxy(new NextRequest("https://app.example.com/"));
  const second = await proxy(new NextRequest("https://app.example.com/"));
  const csp = first.headers.get("Content-Security-Policy");
  expect(csp).toContain("'nonce-");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toBe(second.headers.get("Content-Security-Policy"));
  expect(mockedGetToken).not.toHaveBeenCalled();
});

test("CSP allows no Google hosts while address autocomplete has no key", async () => {
  delete process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  const csp =
    (await proxy(new NextRequest("https://app.example.com/"))).headers.get(
      "Content-Security-Policy",
    ) ?? "";
  expect(csp).not.toMatch(/google/);
});

test("with a key, CSP allows only the Google hosts autocomplete needs", async () => {
  process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY = "test-key";
  try {
    const csp =
      (await proxy(new NextRequest("https://app.example.com/"))).headers.get(
        "Content-Security-Policy",
      ) ?? "";
    expect(csp).toMatch(/connect-src [^;]*https:\/\/maps\.googleapis\.com/);
    expect(csp).toMatch(/connect-src [^;]*https:\/\/places\.googleapis\.com/);
    expect(csp).toMatch(/img-src [^;]*https:\/\/maps\.gstatic\.com/);
    // The script itself is trusted through the nonce, not by allowing a host.
    expect(csp).not.toMatch(/script-src [^;]*googleapis/);
  } finally {
    delete process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  }
});

test("guests cannot access dashboard pages", async () => {
  mockedGetToken.mockResolvedValue(null);
  const response = await proxy(
    new NextRequest("https://app.example.com/dashboard"),
  );
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe(
    "https://app.example.com/login?callbackUrl=%2Fdashboard",
  );
});

test("a failed session refresh cannot authorize dashboard access", async () => {
  mockedGetToken.mockResolvedValue({
    ...token,
    role: "ADMIN",
    error: "RefreshAccessTokenError",
  });
  const response = await proxy(
    new NextRequest("https://app.example.com/dashboard/settings"),
  );
  expect(response.headers.get("location")).toContain("/login?");
});

test("regular users cannot access dashboard pages", async () => {
  mockedGetToken.mockResolvedValue({ ...token, role: "USER" });
  const response = await proxy(
    new NextRequest("https://app.example.com/dashboard/settings"),
  );
  expect(response.headers.get("location")).toBe("https://app.example.com/");
});

test("admins retain dashboard access", async () => {
  mockedGetToken.mockResolvedValue({ ...token, role: "ADMIN" });
  const response = await proxy(
    new NextRequest("https://app.example.com/dashboard/settings"),
  );
  expect(response.headers.get("x-middleware-next")).toBe("1");
});
