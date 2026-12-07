const test = require("node:test");
const assert = require("node:assert/strict");
const { openDatabase, createAtm } = require("../atm");
const { createServer } = require("../server");

let server, base, n = 0;

test.before(async () => {
  server = createServer(createAtm(openDatabase(":memory:")));
  await new Promise(r => server.listen(0, r));
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

async function call(path, { method = "GET", pin, body, raw } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(pin ? { "X-PIN": pin } : {}) },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body))
  });
  return { status: res.status, body: await res.json() };
}

async function register(pin = "1234") {
  const r = await call("/customers", {
    method: "POST", body: { name: "Test Person", email: `p${++n}@test.local`, pin }
  });
  assert.equal(r.status, 201);
  return r.body.account_number;
}

const deposit = (acct, amount, pin = "1234") =>
  call(`/accounts/${acct}/deposit`, { method: "POST", pin, body: { amount } });
const withdraw = (acct, amount, pin = "1234") =>
  call(`/accounts/${acct}/withdraw`, { method: "POST", pin, body: { amount } });
const balance = (acct, pin = "1234") => call(`/accounts/${acct}/balance`, { pin });

test("health check", async () => {
  assert.deepEqual(await call("/health"), { status: 200, body: { status: "ok" } });
});

test("login and register are separate pages", async () => {
  const get = async p => ({ status: (await fetch(base + p)).status, html: await (await fetch(base + p)).text() });
  const login = await get("/");
  const register = await get("/register");
  const account = await get("/account");
  for (const page of [login, register, account]) assert.equal(page.status, 200);
<<<<<<< HEAD
  assert.match(login.html, /Log-in<\/h1>/);
=======
  assert.match(login.html, /Log in<\/h1>/);
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
  assert.doesNotMatch(login.html, /id="email"/);
  assert.match(register.html, /Create an account<\/h1>/);
  assert.doesNotMatch(register.html, /id="account"/);
  assert.equal((await fetch(base + "/style.css")).status, 200);
  assert.equal((await fetch(base + "/app.js")).status, 200);
});

test("register: 10-digit account, zero balance, no PIN returned", async () => {
  const r = await call("/customers", { method: "POST", body: { name: "A", email: "a@x.io", pin: "1234" } });
  assert.equal(r.status, 201);
  assert.match(r.body.account_number, /^\d{10}$/);
  assert.equal(r.body.balance, "0.00");
  assert.equal(r.body.pin, undefined);
  assert.equal(r.body.pin_hash, undefined);
});

test("register: validation errors", async () => {
  for (const body of [
    {}, { name: "", email: "a@b.co", pin: "1234" }, { name: "A", email: "nope", pin: "1234" },
    { name: "A", email: "a@b.co", pin: "12" }, { name: "A", email: "a@b.co", pin: 1234 },
    { name: "   ", email: "a@b.co", pin: "1234" }, { name: "A", pin: "1234" }
  ]) {
    const r = await call("/customers", { method: "POST", body });
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.equal(r.body.error.code, "VALIDATION_ERROR");
  }
});

<<<<<<< HEAD
=======
test("register: email must have @, a domain and a real ending", async () => {
  for (const email of ["nope", "a@b", "a@gmail", "a@gmail.", "a@gmail.c", "a@b..com", "a b@c.com", "@x.com", "a@.com"]) {
    const r = await call("/customers", { method: "POST", body: { name: "A", email, pin: "1234" } });
    assert.equal(r.status, 400, email);
    assert.match(r.body.error.message, /Email must be a valid address/);
  }
  for (const email of ["a@b.co", "first.last+tag@mail.example.co.za", "A@Gmail.COM"]) {
    const r = await call("/customers", { method: "POST", body: { name: "A", email, pin: "1234" } });
    assert.equal(r.status, 201, email);
  }
});

>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
test("register: duplicate email is rejected, ignoring case", async () => {
  await call("/customers", { method: "POST", body: { name: "A", email: "Dup@x.io", pin: "1234" } });
  const r = await call("/customers", { method: "POST", body: { name: "B", email: "dup@X.io", pin: "2222" } });
  assert.equal(r.status, 409);
  assert.equal(r.body.error.code, "DUPLICATE_EMAIL");
});

test("invalid JSON body", async () => {
  const r = await call("/customers", { method: "POST", raw: "{oops" });
  assert.equal(r.status, 400);
  assert.equal(r.body.error.code, "VALIDATION_ERROR");
});

test("unknown account is 404", async () => {
  const r = await balance("0000000000");
  assert.equal(r.status, 404);
  assert.equal(r.body.error.code, "ACCOUNT_NOT_FOUND");
});

test("balance with correct PIN returns exactly account_number and balance", async () => {
  const acct = await register();
  const r = await balance(acct);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { account_number: acct, balance: "0.00" });
});

test("bad JSON on an account route is checked after account/lock/PIN", async () => {
  const acct = await register();
  const url = `/accounts/${acct}/deposit`;
  const ok = await call(url, { method: "POST", pin: "1234", raw: "{oops" });
  assert.equal(ok.status, 400);
  assert.equal(ok.body.error.code, "VALIDATION_ERROR");
  assert.equal((await call(url, { method: "POST", pin: "0000", raw: "{oops" })).status, 401);
  assert.equal((await call("/accounts/0000000000/deposit", { method: "POST", pin: "1234", raw: "{oops" })).status, 404);
});

test("missing PIN is rejected", async () => {
  const acct = await register();
  const r = await call(`/accounts/${acct}/balance`);
  assert.equal(r.status, 401);
  assert.equal(r.body.error.code, "INVALID_PIN");
});

test("deposit and withdraw keep exact 2-decimal balances", async () => {
  const acct = await register();
  await deposit(acct, 0.1);
  assert.equal((await deposit(acct, 0.2)).body.balance, "0.30");
  assert.equal((await deposit(acct, 99.7)).body.balance, "100.00");
  assert.equal((await withdraw(acct, 30)).body.balance, "70.00");
});

test("withdraw: multiples of R10 and sufficient funds", async () => {
  const acct = await register();
  await deposit(acct, 100);
  const odd = await withdraw(acct, 5);
  assert.equal(odd.status, 400);
  assert.equal(odd.body.error.code, "VALIDATION_ERROR");
  const tooMuch = await withdraw(acct, 110);
  assert.equal(tooMuch.status, 422);
  assert.equal(tooMuch.body.error.code, "INSUFFICIENT_FUNDS");
  assert.equal((await balance(acct)).body.balance, "100.00");
});

test("amount validation (after authentication)", async () => {
  const acct = await register();
  for (const amount of [0, -5, 1.234, "50", null, Infinity]) {
    const r = await deposit(acct, amount);
    assert.equal(r.status, 400, String(amount));
    assert.equal(r.body.error.code, "VALIDATION_ERROR");
  }
  // wrong PIN beats a bad amount
  const r = await deposit(acct, -5, "9999");
  assert.equal(r.status, 401);
});

test("third consecutive wrong PIN locks the account", async () => {
  const acct = await register();
  assert.equal((await balance(acct, "0000")).status, 401);
  assert.equal((await balance(acct, "0000")).status, 401);
  const third = await balance(acct, "0000");
  assert.equal(third.status, 423);
  assert.equal(third.body.error.code, "ACCOUNT_LOCKED");
  assert.equal((await balance(acct, "1234")).status, 423);
});

test("a correct PIN resets the failed-attempt counter", async () => {
  const acct = await register();
  await balance(acct, "0000");
  await balance(acct, "0000");
  assert.equal((await balance(acct)).status, 200);
  await balance(acct, "0000");
  await balance(acct, "0000");
  assert.equal((await balance(acct)).status, 200); // not locked
});

test("failed PIN on a transaction counts toward lockout", async () => {
  const acct = await register();
  await deposit(acct, 50, "0000");
  await deposit(acct, 50, "0000");
  assert.equal((await deposit(acct, 50, "0000")).status, 423);
  assert.equal((await deposit(acct, 50)).status, 423);
});

test("unknown route is 404", async () => {
  assert.equal((await call("/nope")).status, 404);
});
<<<<<<< HEAD

test("register: invalid email gets its own message", async () => {
  for (const email of ["nope", "a@b", "a b@c.io", 42, undefined]) {
    const r = await call("/customers", { method: "POST", body: { name: "A", email, pin: "1234" } });
    assert.equal(r.status, 400);
    assert.equal(r.body.error.code, "VALIDATION_ERROR");
    assert.match(r.body.error.message, /email/i);
  }
});

test("deposit and withdraw above the maximum get a clear message", async () => {
  const acct = await register();
  const dep = await deposit(acct, 1_000_000_001);
  assert.equal(dep.status, 400);
  assert.equal(dep.body.error.code, "VALIDATION_ERROR");
  assert.match(dep.body.error.message, /maximum amount allowed per deposit is R1000000000\.00/);
  const wd = await withdraw(acct, 1_000_000_001);
  assert.equal(wd.status, 400);
  assert.match(wd.body.error.message, /maximum amount allowed per withdrawal/);
});
=======
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
