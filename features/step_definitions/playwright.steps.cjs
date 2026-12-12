const assert = require('node:assert/strict');
const { After, AfterStep, Before, Given, Then, When } = require('@cucumber/cucumber');
const { chromium, request } = require('playwright');

let browser;
let page;
let apiContext;

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

Before({ tags: 'not @login' }, async function () {
  browser = await chromium.launch({
    headless: false,
    args: ['--start-maximized'],
  });
  page = await browser.newPage({ viewport: null });
});

After({ tags: 'not @login' }, async function () {
  if (apiContext) {
    await apiContext.dispose();
    apiContext = undefined;
  }
  await browser.close();
});

AfterStep({ tags: '@eventhub' }, async function () {
  await this.attach(await page.screenshot(), 'image/png');
});

Given('I sign in to EventHub through the UI', async function () {
  await page.goto('https://eventhub.rahulshettyacademy.com/login');
  await page.getByLabel('Email').fill(requiredEnv('EVENTHUB_USERNAME'));
  await page.getByLabel('Password').fill(requiredEnv('EVENTHUB_PASSWORD'));
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.waitForURL((url) => url.pathname !== '/login');
});

Given('I create a new event through the Events API', async function () {
  const apiUrl = 'https://api.eventhub.rahulshettyacademy.com/api';
  apiContext = await request.newContext();

  const authResponse = await apiContext.post(`${apiUrl}/auth/login`, {
    data: {
      email: requiredEnv('EVENTHUB_USERNAME'),
      password: requiredEnv('EVENTHUB_PASSWORD'),
    },
  });
  if (!authResponse.ok()) {
    throw new Error(`POST /auth/login failed (${authResponse.status()}): ${await authResponse.text()}`);
  }

  const authResult = await authResponse.json();
  if (authResult.success !== true || typeof authResult.token !== 'string') {
    throw new Error('POST /auth/login returned an unexpected authentication response.');
  }

  const eventResponse = await apiContext.post(`${apiUrl}/events`, {
    headers: { Authorization: `Bearer ${authResult.token}` },
    data: {
      title: `Cucumber Event ${Date.now()}`,
      description: 'Created by the EventHub Cucumber scenario.',
      category: 'Workshop',
      venue: 'EventHub Test Venue',
      city: 'Bangalore',
      eventDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      price: 100,
      totalSeats: 10,
    },
  });
  if (!eventResponse.ok()) {
    throw new Error(`POST /events failed (${eventResponse.status()}): ${await eventResponse.text()}`);
  }

  const eventResult = await eventResponse.json();
  if (eventResult.success !== true || typeof eventResult.data?.title !== 'string') {
    throw new Error('POST /events returned an unexpected event response.');
  }
  this.eventTitle = eventResult.data.title;
});

When('I navigate to the events page', async function () {
  await page.goto('https://eventhub.rahulshettyacademy.com/events');
});

Then('the created event title is visible', async function () {
  await page.getByText(this.eventTitle, { exact: true }).waitFor({ state: 'visible' });
});

Given('I open the Playwright homepage', async function () {
  await page.goto('https://playwright.dev/');
});

When('I follow the {string} link', async function (name) {
  await page.getByRole('link', { name }).click();
});

Then('the page title should contain {string}', async function (expectedText) {
  const title = await page.title();
  assert.ok(title.includes(expectedText), `Expected page title "${title}" to contain "${expectedText}"`);
});

Then('I should see the {string} heading', async function (heading) {
  await page.getByRole('heading', { name: heading }).waitFor({ state: 'visible' });
});
