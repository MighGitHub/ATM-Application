// Small helpers shared by all pages.
const $ = (id) => document.getElementById(id);

function show(text, isError) {
    const box = $("message");
    box.textContent = text || "";
    box.className = text ? (isError ? "err" : "ok") : "";
}

async function api(path, options = {}) {
    let res;
    try {
        res = await fetch(path, options);
    } catch {
        throw new Error("Cannot reach the ATM server. Is it still running?");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error?.message || "The request could not be completed.");
    return data;
}

// Disable buttons while an action runs, and show any error.
async function run(action) {
    const buttons = document.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    show("");
    try {
        await action();
    } catch (err) {
        show(err.message, true);
    } finally {
        buttons.forEach((b) => (b.disabled = false));
    }
}

// The logged-in account lives in sessionStorage (cleared on log out / closing the tab).
const getSession = () => JSON.parse(sessionStorage.getItem("atm") || "null");
const setSession = (s) => sessionStorage.setItem("atm", JSON.stringify(s));
const clearSession = () => sessionStorage.removeItem("atm");
