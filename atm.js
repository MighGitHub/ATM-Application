<<<<<<< HEAD
// ATM app logic + database.
=======
// ATM business logic + database. No HTTP in here.
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
const { randomInt, randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const MAX_AMOUNT = 1_000_000_000; // sanity cap per transaction (R)

class ApiError extends Error {
<<<<<<< HEAD
    constructor(status, code, message) {
        super(message);
        this.status = status;
        this.code = code;
    }
=======
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
}

// ---------- PIN hashing (scrypt, built into Node) ----------
function hashPin(pin) {
<<<<<<< HEAD
    const salt = randomBytes(16);
    return salt.toString("hex") + ":" + scryptSync(pin, salt, 32).toString("hex");
}

function pinMatches(pin, stored) {
    if (typeof pin !== "string" || !/^\d{4}$/.test(pin)) return false;
    const [saltHex, hashHex] = stored.split(":");
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(pin, Buffer.from(saltHex, "hex"), 32);
    return timingSafeEqual(expected, actual);
}

// ---------- Validation ----------
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const invalid = (msg) => new ApiError(400, "VALIDATION_ERROR", msg);

function parseCustomer(body) {
    const bad = invalid("The request body or fields are invalid.");
    if (!isObject(body)) throw bad;
    const { name, email, pin } = body;
    const badEmail = invalid("Invalid email format. Use something like name@example.com.");
    if (typeof name !== "string" || typeof pin !== "string") throw bad;
    if (typeof email !== "string") throw badEmail;
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 1 || cleanName.length > 120) throw bad;
    if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw badEmail;
    if (!/^\d{4}$/.test(pin)) throw bad;
    return { name: cleanName, email: cleanEmail, pin };
}

// Returns the amount in cents (integer) so we never do money maths with floats.
function parseAmountCents(body, action) {
    const bad = invalid("Amount must be a JSON number greater than 0 with at most 2 decimal places.");
    if (!isObject(body)) throw bad;
    const a = body.amount;
    if (typeof a !== "number" || !Number.isFinite(a) || a <= 0) throw bad;
    if (a > MAX_AMOUNT) {
        throw invalid(`The maximum amount allowed per ${action} is R${formatMoney(MAX_AMOUNT * 100)}.`);
    }
    const cents = Math.round(a * 100);
    if (Math.abs(a * 100 - cents) > 1e-8) throw bad;
    return cents;
}

const formatMoney = (cents) => (cents / 100).toFixed(2);

// ---------- Database ----------
function openDatabase(file) {
    const db = new DatabaseSync(file);
    db.exec(`
=======
  const salt = randomBytes(16);
  return salt.toString("hex") + ":" + scryptSync(pin, salt, 32).toString("hex");
}

function pinMatches(pin, stored) {
  if (typeof pin !== "string" || !/^\d{4}$/.test(pin)) return false;
  const [saltHex, hashHex] = stored.split(":");
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(pin, Buffer.from(saltHex, "hex"), 32);
  return timingSafeEqual(expected, actual);
}

// ---------- Validation ----------
const isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);
const invalid = msg => new ApiError(400, "VALIDATION_ERROR", msg);

// name@domain.tld: the domain needs at least one dot, no empty parts ("a@b..com"),
// and a last part of 2+ letters ("a@b.c" is rejected).
const EMAIL_PATTERN = /^[^\s@]+@([a-z0-9-]+\.)+[a-z]{2,}$/i;

function parseCustomer(body) {
  if (!isObject(body)) throw invalid("The request body must be a JSON object.");
  const { name, email, pin } = body;

  if (typeof name !== "string" || name.trim().length < 1 || name.trim().length > 120) {
    throw invalid("Name is required (1 to 120 characters).");
  }
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (cleanEmail.length > 254 || !EMAIL_PATTERN.test(cleanEmail)) {
    throw invalid("Email must be a valid address, like name@example.com.");
  }
  if (typeof pin !== "string" || !/^\d{4}$/.test(pin)) {
    throw invalid("PIN must be exactly 4 digits.");
  }
  return { name: name.trim(), email: cleanEmail, pin };
}

// Returns the amount in cents (integer) so we never do money maths with floats.
function parseAmountCents(body) {
  const bad = invalid("Amount must be a JSON number greater than 0 with at most 2 decimal places.");
  if (!isObject(body)) throw bad;
  const a = body.amount;
  if (typeof a !== "number" || !Number.isFinite(a) || a <= 0 || a > MAX_AMOUNT) throw bad;
  const cents = Math.round(a * 100);
  if (Math.abs(a * 100 - cents) > 1e-8) throw bad;
  return cents;
}

const formatMoney = cents => (cents / 100).toFixed(2);

// ---------- Database ----------
function openDatabase(file) {
  const db = new DatabaseSync(file);
  db.exec(`
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
    CREATE TABLE IF NOT EXISTS accounts (
      account_number      TEXT PRIMARY KEY,
      name                TEXT NOT NULL,
      email               TEXT NOT NULL UNIQUE,
      pin_hash            TEXT NOT NULL,
      balance_cents       INTEGER NOT NULL DEFAULT 0 CHECK (balance_cents >= 0),
      failed_pin_attempts INTEGER NOT NULL DEFAULT 0,
      is_locked           INTEGER NOT NULL DEFAULT 0,
      created_at          TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
<<<<<<< HEAD
    return db;
}

function createAtm(db) {
    // node:sqlite is synchronous, so each operation below runs start-to-finish
    // without anything else interleaving. The transaction makes it all-or-nothing.
    // ApiErrors are thrown only before any balance change (or after the failed-PIN
    // counter was updated on purpose), so we COMMIT on ApiError and ROLLBACK on
    // anything unexpected.
    function transaction(fn) {
        db.exec("BEGIN IMMEDIATE");
        try {
            const result = fn();
            db.exec("COMMIT");
            return result;
        } catch (err) {
            db.exec(err instanceof ApiError ? "COMMIT" : "ROLLBACK");
            throw err;
        }
    }

    // Required order: account exists -> not locked -> PIN correct -> (caller) amount valid.
    function authenticate(accountNumber, pin) {
        const account = db.prepare("SELECT * FROM accounts WHERE account_number = ?").get(accountNumber);
        if (!account) throw new ApiError(404, "ACCOUNT_NOT_FOUND", "Account was not found.");
        if (account.is_locked) throw new ApiError(423, "ACCOUNT_LOCKED", "This account is locked.");

        if (!pinMatches(pin, account.pin_hash)) {
            const attempts = account.failed_pin_attempts + 1;
            const locked = attempts >= 3;
            db.prepare("UPDATE accounts SET failed_pin_attempts = ?, is_locked = ? WHERE account_number = ?").run(
                attempts,
                locked ? 1 : 0,
                accountNumber
            );
            if (locked) throw new ApiError(423, "ACCOUNT_LOCKED", "Account locked after 3 incorrect PIN attempts.");
            throw new ApiError(401, "INVALID_PIN", "The PIN is missing or incorrect.");
        }

        if (account.failed_pin_attempts !== 0) {
            db.prepare("UPDATE accounts SET failed_pin_attempts = 0 WHERE account_number = ?").run(accountNumber);
        }
        return account;
    }

    function setBalance(accountNumber, cents) {
        db.prepare("UPDATE accounts SET balance_cents = ? WHERE account_number = ?").run(cents, accountNumber);
        return { account_number: accountNumber, balance: formatMoney(cents) };
    }

    return {
        register(body) {
            const { name, email, pin } = parseCustomer(body);
            const pinHash = hashPin(pin);
            return transaction(() => {
                if (db.prepare("SELECT 1 FROM accounts WHERE email = ?").get(email)) {
                    throw new ApiError(409, "DUPLICATE_EMAIL", "A customer with this email already exists.");
                }
                let accountNumber;
                do {
                    accountNumber = String(randomInt(0, 10_000_000_000)).padStart(10, "0");
                } while (db.prepare("SELECT 1 FROM accounts WHERE account_number = ?").get(accountNumber));

                db.prepare("INSERT INTO accounts (account_number, name, email, pin_hash) VALUES (?, ?, ?, ?)").run(
                    accountNumber,
                    name,
                    email,
                    pinHash
                );
                return { account_number: accountNumber, name, email, balance: "0.00" };
            });
        },

        balance(accountNumber, pin) {
            return transaction(() => {
                const account = authenticate(accountNumber, pin);
                return { account_number: accountNumber, balance: formatMoney(account.balance_cents) };
            });
        },

        deposit(accountNumber, pin, body) {
            return transaction(() => {
                const account = authenticate(accountNumber, pin);
                const cents = parseAmountCents(body, "deposit");
                return setBalance(accountNumber, account.balance_cents + cents);
            });
        },

        withdraw(accountNumber, pin, body) {
            return transaction(() => {
                const account = authenticate(accountNumber, pin);
                const cents = parseAmountCents(body, "withdrawal");
                if (cents % 1000 !== 0) throw invalid("Withdrawals must be multiples of R10.");
                if (cents > account.balance_cents) {
                    throw new ApiError(
                        422,
                        "INSUFFICIENT_FUNDS",
                        "The withdrawal amount exceeds the available balance."
                    );
                }
                return setBalance(accountNumber, account.balance_cents - cents);
            });
        },
    };
=======
  return db;
}

function createAtm(db) {
  // node:sqlite is synchronous, so each operation below runs start-to-finish
  // without anything else interleaving. The transaction makes it all-or-nothing.
  // ApiErrors are thrown only before any balance change (or after the failed-PIN
  // counter was updated on purpose), so we COMMIT on ApiError and ROLLBACK on
  // anything unexpected.
  function transaction(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (err) {
      db.exec(err instanceof ApiError ? "COMMIT" : "ROLLBACK");
      throw err;
    }
  }

  // Required order: account exists -> not locked -> PIN correct -> (caller) amount valid.
  function authenticate(accountNumber, pin) {
    const account = db.prepare("SELECT * FROM accounts WHERE account_number = ?").get(accountNumber);
    if (!account) throw new ApiError(404, "ACCOUNT_NOT_FOUND", "Account was not found.");
    if (account.is_locked) throw new ApiError(423, "ACCOUNT_LOCKED", "This account is locked.");

    if (!pinMatches(pin, account.pin_hash)) {
      const attempts = account.failed_pin_attempts + 1;
      const locked = attempts >= 3;
      db.prepare("UPDATE accounts SET failed_pin_attempts = ?, is_locked = ? WHERE account_number = ?")
        .run(attempts, locked ? 1 : 0, accountNumber);
      if (locked) throw new ApiError(423, "ACCOUNT_LOCKED", "Account locked after 3 incorrect PIN attempts.");
      throw new ApiError(401, "INVALID_PIN", "The PIN is missing or incorrect.");
    }

    if (account.failed_pin_attempts !== 0) {
      db.prepare("UPDATE accounts SET failed_pin_attempts = 0 WHERE account_number = ?").run(accountNumber);
    }
    return account;
  }

  function setBalance(accountNumber, cents) {
    db.prepare("UPDATE accounts SET balance_cents = ? WHERE account_number = ?").run(cents, accountNumber);
    return { account_number: accountNumber, balance: formatMoney(cents) };
  }

  return {
    register(body) {
      const { name, email, pin } = parseCustomer(body);
      const pinHash = hashPin(pin);
      return transaction(() => {
        if (db.prepare("SELECT 1 FROM accounts WHERE email = ?").get(email)) {
          throw new ApiError(409, "DUPLICATE_EMAIL", "A customer with this email already exists.");
        }
        let accountNumber;
        do {
          accountNumber = String(randomInt(0, 10_000_000_000)).padStart(10, "0");
        } while (db.prepare("SELECT 1 FROM accounts WHERE account_number = ?").get(accountNumber));

        db.prepare("INSERT INTO accounts (account_number, name, email, pin_hash) VALUES (?, ?, ?, ?)")
          .run(accountNumber, name, email, pinHash);
        return { account_number: accountNumber, name, email, balance: "0.00" };
      });
    },

    balance(accountNumber, pin) {
      return transaction(() => {
        const account = authenticate(accountNumber, pin);
        return { account_number: accountNumber, balance: formatMoney(account.balance_cents) };
      });
    },

    deposit(accountNumber, pin, body) {
      return transaction(() => {
        const account = authenticate(accountNumber, pin);
        const cents = parseAmountCents(body);
        return setBalance(accountNumber, account.balance_cents + cents);
      });
    },

    withdraw(accountNumber, pin, body) {
      return transaction(() => {
        const account = authenticate(accountNumber, pin);
        const cents = parseAmountCents(body);
        if (cents % 1000 !== 0) throw invalid("Withdrawals must be multiples of R10.");
        if (cents > account.balance_cents) {
          throw new ApiError(422, "INSUFFICIENT_FUNDS", "The withdrawal amount exceeds the available balance.");
        }
        return setBalance(accountNumber, account.balance_cents - cents);
      });
    }
  };
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
}

module.exports = { ApiError, openDatabase, createAtm };
