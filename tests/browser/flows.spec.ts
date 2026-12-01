import { test, expect, type Page } from '@playwright/test';
async function unlock(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Client Prototype Demo: Quick Unlock as BMC' }).click();
}
const field = (page: Page, text: string) => page.locator('label').filter({ hasText: text }).first().locator('..').locator('input').first();

test('Activation guards, benchmark import, clone/edit, undo, and read-only exports', async ({page}) => {
  await page.goto('/test/setup');
  await expect(page.getByText('Activate or renew your license', {exact:false})).toBeVisible();
  await unlock(page);
  await page.getByRole('link', {name:'Archive', exact:true}).click();
  await page.getByRole('button',{name:'Load Validation Benchmarks (9 tests)'}).click();
  await page.getByRole('button',{name:'Load Validation Benchmarks (9 tests)'}).click();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('shuidi_records_v4')!).length)).toBe(10);
  await page.getByPlaceholder('Search Code, Site, or Client...').fill('DL1');
  await page.getByRole('link',{name:'Open Record'}).click();
  await page.getByRole('button',{name:'Edit Technical Resume'}).click();
  await expect(field(page,'Water Temperature')).toHaveValue('19.5');
  await field(page,'Water Temperature').fill('19.4');
  await field(page,'Test Depth from Ground').fill('-5.27');
  await page.getByRole('button',{name:'Save Draft & Exit'}).click();
  const updated = await page.evaluate(()=>JSON.parse(localStorage.getItem('shuidi_records_v4')!).find((r:{id:string})=>r.id==='benchmark-dl1'));
  expect(updated.config.waterTempC).toBe(19.4);
  expect(updated.minUnsaturatedMmh).not.toBeCloseTo(4850.998943,2);
  await page.getByRole('link',{name:'Archive',exact:true}).click();
  await page.getByPlaceholder('Search Code, Site, or Client...').fill('DL1');
  await page.getByRole('link',{name:'Open Record'}).click();
  await page.getByRole('link',{name:'Add Next Test on Same Site'}).click();
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Proceed to Dry Soil (Unsaturated) Test'}).click();
  await expect(page.getByText('Pit-to-Surface Stopwatch')).toBeVisible();
  await page.getByRole('button',{name:'Min/Sec',exact:true}).click();
  await page.getByRole('button',{name:'Commit Step',exact:true}).click();
  await expect(page.getByRole('button',{name:'Undo Last Step'})).toBeEnabled();
  await page.getByRole('button',{name:'Undo Last Step'}).click();
  await expect(page.getByRole('button',{name:'Undo Last Step'})).toBeDisabled();
  const cloned = await page.evaluate(()=>JSON.parse(localStorage.getItem('shuidi_records_v4')!)[0]);
  expect(cloned.id).not.toBe('benchmark-dl1'); expect(cloned.unsaturatedSteps).toEqual([]); expect(cloned.minUnsaturatedMmh).toBeNull();
  await page.getByRole('button',{name:'Expired',exact:true}).click();
  await expect(page.getByText('Activate or renew your license',{exact:false})).toBeVisible();
  await page.getByRole('link',{name:'Archive',exact:true}).click();
  await expect(page.getByRole('button',{name:'Load Validation Benchmarks (9 tests)'})).toBeDisabled();
  await expect(page.getByRole('button',{name:'Delete record'}).first()).toBeDisabled();
  await page.getByPlaceholder('Search Code, Site, or Client...').fill('DL1');
  await page.getByRole('link',{name:'Open Record'}).last().click();
  await expect(page.getByRole('button',{name:'Edit Technical Resume'})).toBeDisabled();
  await page.getByRole('button',{name:'Analytics & PDF / CSV Export'}).click();
  await expect(page.getByText('10', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Share via WhatsApp / Email' }).click();
  await expect(page.getByText('Choose what to include when sharing')).toBeVisible();
  await page.getByRole('button', { name: 'Close modal' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button',{name:'Export CSV (Excel-compatible)'}).click();
  expect((await download).suggestedFilename()).toContain('.csv');
  await page.emulateMedia({media:'print'});
  await expect(page.locator('.certificate')).toBeVisible();
  await expect(page.locator('.certificate svg')).toHaveCount(2);
  await expect(page.locator('.certificate svg').first().getByText('Volume (L)')).toBeVisible();
  await expect(page.locator('.certificate svg').nth(1).getByText('Infiltrability (mm/h)')).toBeVisible();
  await expect(page.locator('.certificate img')).toBeVisible();
  await page.pdf({path:'test-results/certificate.pdf',format:'A4'});
});

test('Owner signed token round trip, reload, Italian, and responsive layouts', async ({page}) => {
  await page.goto('/owner-keygen');
  await page.getByRole('button',{name:'Generate Signed Cryptographic License Key'}).click();
  const token = await page.locator('code').innerText();
  await page.getByRole('button',{name:'SHUIDI Android App',exact:true}).click();
  await page.getByPlaceholder('BMC-SHUIDI-...').fill(token);
  await page.getByRole('button',{name:'Activate & Enter SHUIDI',exact:true}).click();
  await expect(page.getByRole('link',{name:'Start New Infiltration Test'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link',{name:'Start New Infiltration Test'})).toBeVisible();
  await page.getByRole('button',{name:'Italiano',exact:true}).click();
  await expect(page.getByRole('link',{name:'Avvia Nuova Prova di Infiltrazione'})).toBeVisible();
  await page.getByRole('link',{name:'Avvia Nuova Prova di Infiltrazione'}).click();
  await page.getByRole('combobox',{name:'Visualizzazione'}).selectOption('desktop');
  await expect(page.locator('[data-viewport]')).toHaveAttribute('data-viewport','desktop');
  await page.screenshot({path:'test-results/desktop.png',fullPage:true});
  for(const width of [360,400,768,1280]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.setViewportSize({width:400,height:900});
  await page.screenshot({path:'test-results/mobile.png',fullPage:true});
});
