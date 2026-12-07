<<<<<<< HEAD
#  ATM
=======
# ATM
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62

A small ATM app: register, check balance, deposit, withdraw.
One Node process, one SQLite file, three plain HTML pages (log in, register, account).

<<<<<<< HEAD
#  Run in VS Code
1. Open this folder in VS Code.
2. Press **F5** (Run and Debug -> "Run ATM (opens browser)").

The server starts and your browser opens at http://localhost:3000.
Press the red square (Stop) to shut it down. To run the tests, pick "Run tests" in the same dropdown.

#  run on Terminal (cmd)
Needs **Node 22.5 or newer** (`node -v` to check). Without VS Code: `npm start` / `npm test`.

#  Rules
=======
## Run from VS Code
1. Open this folder in VS Code.
2. Press **F5** (Run and Debug → "Run ATM (opens browser)").
Press the red square (Stop) to shut it down. To run the tests, pick "Run tests" in the same dropdown.

## Run from Terminal
Requirements **Node 22.5 or newer**. 
1. `npm start` / `npm test`.

The server starts and your browser opens at http://localhost:3000.

## Rules

>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
- Account number: random, unique, 10 digits.
- PIN: 4 digits, stored as a salted scrypt hash.
- 3 wrong PINs in a row locks the account; a correct PIN resets the count.
- Withdrawals: multiples of R10, cannot exceed the balance.
<<<<<<< HEAD
- Checks run in this order: account exists -> not locked -> PIN correct -> amount valid.
- The logged-in account and PIN are kept in the browser tab's sessionStorage until you log out or close the tab.
- Money is stored as whole cents, so there are no floating-point errors.

Data lives in `data/atm.db` (created on first run). Delete that file to start fresh.

#  API
=======
- Checks run in this order: account exists → not locked → PIN correct → amount valid.
- The logged-in account and PIN are kept in the browser tab's sessionStorage until you log out or close the tab.
- Money is stored as whole cents, so there are no floating-point errors.

Data stored in `data/atm.db` (created on first run). Delete that file to start fresh.

## API
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62

Account calls need an `X-PIN` header. Errors look like `{"error":{"code":"...","message":"..."}}`.

| Method | Path | Body |
|---|---|---|
| GET | `/health` | |
| POST | `/customers` | `{"name","email","pin"}` |
| GET | `/accounts/:number/balance` | |
| POST | `/accounts/:number/deposit` | `{"amount": 500}` |
| POST | `/accounts/:number/withdraw` | `{"amount": 200}` |

<<<<<<< HEAD
#  Files
=======
## Files
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62

- `server.js` – HTTP routes and startup
- `atm.js` – validation, PIN handling, database, account rules
- `public/login.html`, `register.html`, `account.html` – the three pages (log in is the home page)
- `public/app.js`, `style.css` – small shared helpers and styling
- `test/atm.test.js` – tests (in-memory database, run in about a second)
