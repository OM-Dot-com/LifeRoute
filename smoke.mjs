import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4286, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e);
      errors.push(e);
    });
    await p.goto("http://127.0.0.1:4286");
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const check = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await p.waitForTimeout(600);
    await check();
    await p.screenshot({ path: process.env.TEMP + "/lr" + width + ".png" });
    if (width === 390) await click("Change theme");
    await click("Guided demo");
    await click("Alert Parel Medical");
    await click("Accept & simulate half the trip");
    await click("Monsoon closure");
    await check();
    await click("Approve reroute to Sion Central");
    await click("Simulate confirmation & handover");
    const download = p.waitForEvent("download");
    await click("Download case review");
    assert((await download).suggestedFilename().endsWith("-review.txt"));
    await click("Replay");
    await click("Exit guide");
    await click("Launch Demo");
    await click("Ambulance Crew");
    await click("Start emergency case");
    await click("Request refresh at Worli Health");
    await click("Hospital Administrator");
    await click("Refresh requested · Worli Health");
    await click("Refresh readiness");
    await click("Emergency Dispatcher");
    await p.getByText(/Backup coverage/).waitFor();
    await click("Ambulance Crew");
    await click("Select Parel Medical & alert");
    await click("Hospital Administrator");
    await click("Acknowledge");
    await click("Accept");
    await check();
    await click("Ambulance Crew");
    await p.getByText("Parel Medical · Accepted").first().waitFor();
    await click("Simulator");
    await click("Capacity loss");
    await click("Switch to Sion Central & alert");
    await click("Start navigation +25%");
    for (let i = 0; i < 3; i++) await click("Advance journey +25%");
    await click("Complete handover");
    await click("Emergency Dispatcher");
    await check();
    await click("Patient Family");
    assert(!(await p.locator("body").innerText()).includes("Cardiac"));
    await p.reload();
    await click("Launch Demo");
    await click("Patient Family");
    await p
      .getByText(/Handover complete/)
      .first()
      .waitFor();
    await click("Ambulance Crew");
    await click("Reset demo");
    await p.context().setOffline(true);
    await p.getByText(/Offline · cached/).waitFor();
    await check();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
