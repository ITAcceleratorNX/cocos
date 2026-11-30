#!/usr/bin/env node
/** Local smoke: register → login → recover. Run with: node scripts/local-verify.mjs */
const BASE = process.env.BASE_URL || "http://localhost:3000";
const phone = `7700${String(Date.now()).slice(-7)}`;
const email = `test${Date.now()}@example.com`;
const pass = "TestPass1";
const newPass = "NewPass99";
const lines = [];
const ok = (m) => lines.push(`PASS  ${m}`);
const fail = (m, d = "") => lines.push(`FAIL  ${m}${d ? ` — ${d}` : ""}`);

function cookiesFrom(res, prev = "") {
  const map = new Map();
  for (const p of prev.split(";").map((s) => s.trim()).filter(Boolean)) {
    const i = p.indexOf("=");
    if (i > 0) map.set(p.slice(0, i), p.slice(i + 1));
  }
  for (const c of res.headers.getSetCookie?.() || []) {
    const first = c.split(";")[0];
    const i = first.indexOf("=");
    if (i > 0) map.set(first.slice(0, i), first.slice(i + 1));
  }
  return [...map.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

async function req(path, { method = "GET", body, cookie } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* html */
  }
  return { status: res.status, json, text, res };
}

async function main() {
  const health = await req("/api/health");
  health.json?.ok ? ok("health") : fail("health");

  for (const p of ["/partner", "/cabinet/login", "/cabinet/recover", "/favicon.svg"]) {
    const r = await req(p);
    r.status === 200 ? ok(`page ${p}`) : fail(`page ${p}`, String(r.status));
  }

  let apply = await req("/api/partners/apply", {
    method: "POST",
    body: { name: "Verify", phone, email, password: pass, consent: true },
  });
  let cookie = cookiesFrom(apply.res);
  apply.json?.ok ? ok("register+password+session") : fail("register", JSON.stringify(apply.json));

  await req("/api/auth/logout", { method: "POST", cookie });
  cookie = "";

  let login = await req("/api/auth/login", {
    method: "POST",
    body: { phone, password: pass },
  });
  cookie = cookiesFrom(login.res);
  login.json?.ok ? ok("login phone+password") : fail("login phone");

  await req("/api/auth/logout", { method: "POST", cookie });
  login = await req("/api/auth/login", {
    method: "POST",
    body: { email, password: pass },
  });
  login.json?.ok ? ok("login email+password") : fail("login email");

  const bad = await req("/api/auth/login", {
    method: "POST",
    body: { phone, password: "wrongpass" },
  });
  bad.status === 401 ? ok("wrong password 401") : fail("wrong password");

  // OTP login must be gone
  const otp = await req("/api/auth/verify", {
    method: "POST",
    body: { phone, code: "000000" },
  });
  otp.status === 404 ? ok("verify route removed") : fail("verify still exists", String(otp.status));

  const rc = await req("/api/auth/request-code", {
    method: "POST",
    body: { phone },
  });
  const code = rc.json?.code || "000000";
  rc.json?.ok ? ok("recover request-code") : fail("request-code", JSON.stringify(rc.json));

  const reset = await req("/api/auth/set-password", {
    method: "POST",
    body: { phone, code, password: newPass },
  });
  cookie = cookiesFrom(reset.res);
  reset.json?.ok ? ok("recover set-password") : fail("recover", JSON.stringify(reset.json));

  login = await req("/api/auth/login", {
    method: "POST",
    body: { phone, password: newPass },
  });
  cookie = cookiesFrom(login.res);
  login.json?.ok ? ok("login after recover") : fail("login after recover");

  const cab = await req("/cabinet", { cookie });
  /link-row__thumb|Реферальные ссылки/.test(cab.text)
    ? ok("cabinet product preview")
    : fail("cabinet preview");

  const passN = lines.filter((l) => l.startsWith("PASS")).length;
  const failN = lines.filter((l) => l.startsWith("FAIL")).length;
  console.log(lines.join("\n"));
  console.log(`\nSUMMARY pass=${passN} fail=${failN}`);
  process.exit(failN ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
