import { test, expect, _electron } from '@playwright/test';

let electronApp : Awaited<ReturnType<typeof _electron.launch>>;
let mainPage : Awaited<ReturnType<typeof electronApp.firstWindow>>;

async function waitForPreloadScript() {
  return new Promise((resolve) => {
    const interval = setInterval(async () => {
      const electronBridge = await mainPage.evaluate(() => {
        return (window as Window & { electron?: any }).electron;
      });
      if (electronBridge) {
        clearInterval(interval);
        resolve(true);
      }
    }, 100);
  });
}

test.beforeEach(async () => {
  // Start the Electron app.
  electronApp = await _electron.launch({ 
    args: ['.'],
    env:  {
      ...process.env,
      NODE_ENV: 'development',
      PLAYWRIGHT_TEST: '1',
    },
  });

  // Evaluate the main window's title.
  mainPage = await electronApp.firstWindow();
  await waitForPreloadScript();
});

test.afterEach(async () => {
  await electronApp.close();
});

test('custom frame should minimize the mainWindow', async () => {
  await mainPage.click('#minimize');
  const isMinimized =await electronApp.evaluate(( electron ) => {
    return electron.BrowserWindow.getAllWindows()[0].isMinimized();
    // expect(mainWindow.isMinimized()).toBe(true);
  });
  expect(isMinimized).toBeTruthy();
});

test('should create a custom menu', async() => {
  const menu = await electronApp.evaluate((electron) => {
    return electron.Menu.getApplicationMenu();
  });
  expect(menu).not.toBeNull();
  expect(menu?.items.length).toBeGreaterThan(0);
});
