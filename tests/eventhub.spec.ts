import { expect, test as base, type Page } from '@playwright/test';

interface EventCreationResponse {
  success: true;
  data: {
    id: number;
    title: string;
  };
}

interface AuthResponse {
  success: true;
  token: string;
}

interface EventHubFixtures {
  authenticatedPage: Page;
  createEvent: EventCreationResponse;
}

function isAuthResponse(value: unknown): value is AuthResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    value.success === true &&
    'token' in value &&
    typeof value.token === 'string'
  );
}

function isEventCreationResponse(value: unknown): value is EventCreationResponse {
  if (typeof value !== 'object' || value === null || !('success' in value) || !('data' in value)) {
    return false;
  }

  const data = value.data;
  return (
    value.success === true &&
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    typeof data.id === 'number' &&
    'title' in data &&
    typeof data.title === 'string'
  );
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const test = base.extend<EventHubFixtures>({
  authenticatedPage: async ({ page }, use) => {
    await page.goto('https://eventhub.rahulshettyacademy.com/login');
    await page.getByLabel('Email').fill(requiredEnv('EVENTHUB_USERNAME'));
    await page.getByLabel('Password').fill(requiredEnv('EVENTHUB_PASSWORD'));
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL((url) => url.pathname !== '/login');

    await use(page);
  },

  createEvent: async ({ request }, use) => {
    const apiUrl = 'https://api.eventhub.rahulshettyacademy.com/api';
    const authResponse = await request.post(`${apiUrl}/auth/login`, {
      data: {
        email: requiredEnv('EVENTHUB_USERNAME'),
        password: requiredEnv('EVENTHUB_PASSWORD'),
      },
    });

    if (!authResponse.ok()) {
      throw new Error(`POST /auth/login failed (${authResponse.status()}): ${await authResponse.text()}`);
    }

    const authResult: unknown = await authResponse.json();
    if (!isAuthResponse(authResult)) {
      throw new Error('POST /auth/login returned an unexpected authentication response.');
    }

    const response = await request.post(`${apiUrl}/events`, {
      headers: { Authorization: `Bearer ${authResult.token}` },
      data: {
        title: `Playwright Event ${Date.now()}`,
        description: 'Created by the Playwright test fixture.',
        category: 'Workshop',
        venue: 'EventHub Test Venue',
        city: 'Bangalore',
        eventDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        price: 100,
        totalSeats: 10,
      },
    });

    if (!response.ok()) {
      throw new Error(`POST /events failed (${response.status()}): ${await response.text()}`);
    }

    const result: unknown = await response.json();
    if (!isEventCreationResponse(result)) {
      throw new Error('POST /events returned an unexpected event response.');
    }

    await use(result);
  },
});

test('shows an event created through the API', async ({ authenticatedPage, createEvent }) => {
  await authenticatedPage.goto('/events');
  await expect(authenticatedPage.getByText(createEvent.data.title, { exact: true })).toBeVisible();
});
