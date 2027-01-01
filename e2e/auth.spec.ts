import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "correct-password";
const newEmail = () => `${randomUUID()}@gmail.com`;
const newUsername = () => `test_${randomUUID().slice(0, 13).replace("-", "")}`;

async function submit(
  page: Page,
  button: string,
  email: string,
  password: string,
) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: button }).click();
}

async function submitSignup(
  page: Page,
  email: string,
  username = newUsername(),
  password = PASSWORD,
) {
  await page.goto("/signup");
  await page.getByLabel("Username").fill(username);
  await submit(page, "Create account", email, password);
}

async function signUp(page: Page, email: string, username = newUsername()) {
  await submitSignup(page, email, username);
  await expect(page).toHaveURL("/lobby");
}

async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
}

test.describe("signup", () => {
  test("creates an account and opens the lobby", async ({ page }) => {
    const username = newUsername();
    await signUp(page, newEmail(), username);
    await expect(
      page.getByText(`You are logged in as ${username}`),
    ).toBeVisible();
  });

  test("rejects an email that is already used", async ({ page }) => {
    const email = newEmail();
    await signUp(page, email);
    await logOut(page);

    await submitSignup(page, email);
    await expect(page.getByText("User already registered")).toBeVisible();
    await expect(page).toHaveURL("/signup");
  });

  test("rejects a username that is taken, even in capitals", async ({
    page,
  }) => {
    const username = newUsername();
    await signUp(page, newEmail(), username);
    await logOut(page);

    await submitSignup(page, newEmail(), username.toUpperCase());
    await expect(page.getByText("That username is taken.")).toBeVisible();
    await expect(page).toHaveURL("/signup");
  });

  test("does not submit a password under 8 characters", async ({ page }) => {
    await submitSignup(page, newEmail(), newUsername(), "short");
    await expect(page.getByLabel("Password")).toBeFocused();
    await expect(page).toHaveURL("/signup");
  });
});

test.describe("login", () => {
  test("opens the lobby with the right password", async ({ page }) => {
    const email = newEmail();
    const username = newUsername();
    await signUp(page, email, username);
    await logOut(page);

    await page.goto("/login");
    await submit(page, "Log in", email, PASSWORD);
    await expect(page).toHaveURL("/lobby");
    await expect(
      page.getByText(`You are logged in as ${username}`),
    ).toBeVisible();
  });

  test("shows an error and keeps the email with a wrong password", async ({
    page,
  }) => {
    const email = newEmail();
    await page.goto("/login");
    await submit(page, "Log in", email, "wrong-password");
    await expect(page.getByText("Invalid login credentials")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue(email);
  });
});

test.describe("logout", () => {
  test("switches the navbar and blocks the lobby", async ({ page }) => {
    await signUp(page, newEmail());
    await logOut(page);

    const navbar = page.getByRole("navigation");
    await expect(navbar.getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(navbar.getByRole("button", { name: "Log out" })).toBeHidden();

    await page.goto("/lobby");
    await expect(page).toHaveURL("/login");
  });
});
