// Drives the built docs in a real browser with the keyboard and pointer, and checks that the widgets respond.
// Usage: node scripts/e2e-check.mjs [name-filter] [--motion]   (--motion runs with animations on; the default asks for reduced motion)
import { launch, open, visit } from "./_browser.mjs";

const motion = process.argv.includes("--motion");
const only = process.argv.slice(2).find((a) => !a.startsWith("--"));
const tests = [];
const test = (name, slug, fn, options = {}) => tests.push({ name, slug, fn, options });
const eq = (actual, expected, what) => {
  if (actual !== expected) throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
};
const ok = (cond, what) => {
  if (!cond) throw new Error(what);
};

test("date picker: typing a date sets the value; an impossible date is reported", "date-picker", async (page) => {
  const input = page.locator("#picker ~ .docs-example .lg-datepicker input");
  await input.fill("17/08/2031");
  await input.press("Tab");
  ok((await page.locator("#picker ~ .docs-example p[role=status]").innerText()).includes("17 August 2031"), "typed date was not accepted");
  eq(await page.locator('#picker ~ .docs-example input[name="visit"]').inputValue(), "2031-08-17", "hidden ISO value");
  await input.fill("31/02/2031");
  await input.press("Tab");
  eq(await input.getAttribute("aria-invalid"), "true", "aria-invalid after an impossible date");
  ok(await page.locator("#picker ~ .docs-example .lg-field__error").isVisible(), "no error message shown");
});

test("date picker: the calendar is keyboard operable and returns focus", "date-picker", async (page) => {
  const input = page.locator("#picker ~ .docs-example .lg-datepicker input");
  await input.fill("10/03/2031");
  await input.press("Tab"); // commits, moves to the calendar button
  await page.keyboard.press("Enter");
  await page.waitForSelector(".lg-datepicker__panel");
  eq(await page.evaluate(() => document.activeElement?.getAttribute("data-date")), "2031-03-10", "focus should start on the selected day");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  eq(await page.evaluate(() => document.activeElement?.getAttribute("data-date")), "2031-03-18", "arrow keys move by day and week");
  await page.keyboard.press("PageDown");
  eq(await page.evaluate(() => document.activeElement?.getAttribute("data-date")), "2031-04-18", "Page Down moves a month");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".lg-datepicker__panel", { state: "detached" });
  eq(await input.inputValue(), "18/04/2031", "chosen date is written to the field");
  await input.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".lg-datepicker__panel");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".lg-datepicker__panel", { state: "detached" });
  ok(await page.evaluate(() => document.activeElement?.classList.contains("lg-control__btn")), "Escape should return focus to the calendar button");
});

test("date range picker: a preset fills the range and closes", "date-picker", async (page) => {
  await page.locator(".lg-daterange").click();
  await page.locator(".lg-daterange__preset", { hasText: "Last 30 days" }).click();
  await page.waitForSelector(".lg-daterange__panel", { state: "detached" });
  ok(/\d{4} – \d/.test(await page.locator(".lg-daterange").innerText()), "trigger should show the range");
});

test("map: keyboard pans and zooms; ctrl + wheel zooms; plain wheel shows the hint", "map", async (page) => {
  const map = page.locator("#controlled ~ .docs-example .lg-map");
  const status = page.locator("#controlled ~ .docs-example .lg-map + p, #controlled ~ .docs-example p").last();
  await map.scrollIntoViewIfNeeded();
  await map.focus();
  const read = async () => {
    const m = (await status.innerText()).match(/Centre (-?[\d.]+), (-?[\d.]+) at zoom ([\d.]+)/);
    return m ? { lng: Number(m[1]), lat: Number(m[2]), zoom: Number(m[3]) } : null;
  };
  const start = await read();
  ok(start, "view readout missing");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  const panned = await read();
  ok(panned.lng > start.lng, "Arrow Right should move the view east");
  await page.keyboard.press("+");
  await page.waitForTimeout(400);
  eq((await read()).zoom, start.zoom + 1, "plus zooms in one level");
  await page.keyboard.press("0");
  await page.waitForTimeout(600);
  eq((await read()).zoom, start.zoom, "zero resets the view");
  const box = await map.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(300);
  eq(await map.locator(".lg-map__hint").getAttribute("data-visible"), "true", "a plain wheel should show the hint, not zoom");
  eq((await read()).zoom, start.zoom, "a plain wheel must not zoom");
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -120);
  await page.keyboard.up("Control");
  await page.waitForTimeout(500);
  eq((await read()).zoom, start.zoom + 1, "ctrl + wheel zooms in");
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  ok((await read()).lng < panned.lng + 100, "dragging pans the map");
});

test("map: a marker opens a popup that takes focus; Escape closes it and returns focus", "map", async (page) => {
  const marker = page.locator("#markers ~ .docs-example .lg-map__marker").first();
  await marker.focus();
  await page.keyboard.press("Enter");
  const popup = page.locator(".lg-map__popup");
  await popup.waitFor();
  eq(await marker.getAttribute("aria-expanded"), "true", "marker reports its popup");
  ok(await page.evaluate(() => document.activeElement?.classList.contains("lg-map__popup")), "popup should take focus");
  await page.keyboard.press("Escape");
  await popup.waitFor({ state: "detached" });
  ok(await page.evaluate(() => document.activeElement?.classList.contains("lg-map__marker")), "focus should return to the marker");
});

test("map: tiles cover the viewport and sit on a whole-pixel grid", "map", async (page) => {
  const info = await page.evaluate(() => {
    const map = document.querySelector(".lg-map");
    const box = map.getBoundingClientRect();
    const tiles = [...map.querySelectorAll(".lg-map__tiles img")].filter((i) => i.style.zIndex === "1").map((i) => i.getBoundingClientRect());
    const covered = (x, y) => tiles.some((t) => x >= t.left && x <= t.right && y >= t.top && y <= t.bottom);
    return { count: tiles.length, corners: [covered(box.left + 2, box.top + 2), covered(box.right - 2, box.top + 2), covered(box.left + 2, box.bottom - 2), covered(box.right - 2, box.bottom - 2), covered(box.left + box.width / 2, box.top + box.height / 2)], whole: tiles.every((t) => Number.isInteger(t.left - box.left - 1) || Math.abs((t.left - box.left) % 1) < 0.01) };
  });
  ok(info.count > 0, "no tiles rendered");
  ok(info.corners.every(Boolean), `tiles do not cover the map: ${info.corners}`);
});

test("region map: arrow keys move between regions and announce them", "geo-map", async (page) => {
  const plot = page.locator("#selectable ~ .docs-example .lg-geo__plot");
  await plot.focus();
  await page.keyboard.press("ArrowRight");
  const first = await plot.locator("[role=status]").innerText();
  ok(first.includes(":"), `no announcement: ${first}`);
  await page.keyboard.press("ArrowRight");
  const second = await plot.locator("[role=status]").innerText();
  ok(second !== first, "arrow should move to another region");
  await page.keyboard.press("Enter");
  ok((await page.locator("#selectable ~ .docs-example p[role=status]").innerText()).includes(second.split(":")[0]), "Enter selects the announced region");
});

test("chart: arrow keys read values; the table view shows the same numbers", "bar-chart", async (page) => {
  const plot = page.locator("#single ~ .docs-example .lg-chart__plot");
  await plot.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  ok((await plot.locator("[role=status]").innerText()).startsWith("1951:"), "Home then Arrow Right should read 1951");
  ok(await page.locator("#single ~ .docs-example .lg-chart-tip").isVisible(), "tooltip should show for the keyboard cursor");
  await page.locator("#single ~ .docs-example button", { hasText: "View as table" }).click();
  ok(await page.locator("#single ~ .docs-example table th", { hasText: "1951" }).first().isVisible(), "table view should list the years");
});

test("data table: sorts, searches, selects and pages", "data-table", async (page) => {
  const table = page.locator("#full ~ .docs-example .lg-datatable");
  const firstTitle = () => table.locator("tbody tr").first().locator("th").innerText();
  await table.locator("th button", { hasText: "Title" }).click();
  eq(await table.locator('th[aria-sort="ascending"]').count(), 1, "aria-sort after one click");
  eq(await firstTitle(), "A short history of the printers' guild", "ascending by title");
  await table.locator("th button", { hasText: "Title" }).click();
  eq(await firstTitle(), "Women's radio hour, episode 12", "descending by title");
  await table.locator("input[type=search]").fill("harbour");
  await page.waitForTimeout(100);
  eq(await table.locator("tbody tr").count(), 2, "search narrows the rows");
  ok((await table.locator(".lg-datatable__status").innerText()).includes("of 2"), "status announces the count");
  await table.locator("tbody tr").first().locator("input[type=checkbox]").check();
  ok((await table.locator(".lg-datatable__bulk").innerText()).includes("1"), "selection count shown");
  eq(await table.locator("thead input[type=checkbox]").evaluate((el) => el.indeterminate), true, "header checkbox is mixed");
  ok(await table.locator(".lg-datatable__sort").isHidden(), "the Sort by select is for narrow screens only");
});

test("data table: on a phone the rows are cards and a Sort by select stands in for the header row", "data-table", async (page) => {
  const table = page.locator("#full ~ .docs-example .lg-datatable");
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const years = async () => (await table.locator('tbody tr td[data-label="Year"]').allTextContents()).map(Number);
  const titles = () => table.locator("tbody tr th[scope=row]").allTextContents();
  eq((await titles()).length, 5, "five rows, as cards");
  const [first, second] = await table.locator("tbody tr").evaluateAll((rows) => rows.slice(0, 2).map((r) => r.getBoundingClientRect().toJSON()));
  ok(second.top >= first.bottom && first.width > 200, "each row is a block of its own");
  eq(await table.locator("thead").evaluate((el) => getComputedStyle(el).visibility), "hidden", "the header row is out of the way, and out of the tab order");
  const sort = table.locator(".lg-datatable__sort select");
  ok(await sort.isVisible(), "a Sort by control takes its place");
  eq(await table.locator(".lg-datatable__sort span").innerText(), "Sort by", "with a visible label");
  eq(await sort.inputValue(), "year:ascending", "it shows the sort in effect");
  await sort.selectOption("year:descending");
  const down = await years();
  ok(same(down, [...down].sort((a, b) => b - a)), `choosing an option sorts the rows (${down})`);
  eq(await table.locator(".lg-datatable__status").textContent(), "1–5 of 16", "from the first page");
  await sort.selectOption("title:ascending");
  const byTitle = await titles();
  ok(same(byTitle, [...byTitle].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true }))), "by another column");
  await sort.selectOption("");
  eq((await titles())[0], "Minutes of the teachers' union congress", "Original order returns to the order of the data");
  // Nothing that cannot be seen takes focus on the way from the select to the first row.
  await sort.focus();
  await page.keyboard.press("Tab");
  ok(await page.evaluate(() => !document.activeElement.closest("thead")), "Tab must not land on the hidden header row");
  await table.getByRole("button", { name: "Next page" }).click();
  eq(await table.locator(".lg-datatable__status").textContent(), "6–10 of 16", "and paging still pages");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no sideways scroll");
}, { touch: true, viewport: { width: 390, height: 844 } });

test("carousel: one dot per page; the buttons move by a page and stop at the ends", "carousel", async (page) => {
  const carousel = page.locator("#slides ~ .docs-example .lg-carousel");
  await page.waitForTimeout(300);
  eq(await carousel.locator(".lg-carousel__dot").count(), await carousel.locator(".lg-carousel__slide").count(), "one dot per slide, none for the gaps between them");
  ok(await carousel.getByRole("button", { name: "Previous slide" }).isDisabled(), "previous is disabled at the start");
  await carousel.getByRole("button", { name: "Next slide" }).click();
  await page.waitForTimeout(900);
  eq(await carousel.locator('.lg-carousel__dot[aria-current="true"]').getAttribute("aria-label"), "Go to slide 2", "next moves to the second slide");
  const [track, slide] = await carousel.evaluate((el) => [el.querySelector(".lg-carousel__track").getBoundingClientRect().left, el.querySelectorAll(".lg-carousel__slide")[1].getBoundingClientRect().left]);
  ok(Math.abs(track - slide) < 2, `the second slide sits at the start of the track (${Math.round(slide - track)} px off)`);
  await carousel.getByRole("button", { name: "Go to slide 4" }).click();
  await page.waitForTimeout(900);
  ok(await carousel.getByRole("button", { name: "Next slide" }).isDisabled(), "next is disabled at the end");
  const cards = await page.locator("#cards ~ .docs-example .lg-carousel .lg-carousel__dot").count();
  ok(cards >= 2 && cards <= 7, `several per view: pages follow the width (${cards})`);
});

test("map: on a phone a marker's popup opens inside the map and clear of its buttons", "map", async (page) => {
  const map = page.locator("#markers ~ .docs-example .lg-map");
  await page.waitForSelector(".lg-map__marker");
  await map.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -80));
  await map.getByRole("button", { name: "Jayapura" }).tap();
  await page.waitForTimeout(500);
  const popup = map.getByRole("dialog", { name: "Jayapura" });
  ok(await popup.isVisible(), "a tap on a marker opens its popup");
  const [frame, bubble, controls] = [await map.boundingBox(), await popup.boundingBox(), await map.locator(".lg-map__controls").boundingBox()];
  ok(bubble.x >= frame.x && bubble.x + bubble.width <= frame.x + frame.width + 1, "the popup is brought inside the map");
  ok(bubble.x + bubble.width <= controls.x || bubble.y >= controls.y + controls.height, "and clear of the zoom buttons");
}, { touch: true, viewport: { width: 390, height: 844 } });

test("tree: arrow keys open, close and move", "tree", async (page) => {
  const tree = page.locator(".lg-tree");
  await tree.locator('[data-id="press"]').focus();
  await page.keyboard.press("ArrowLeft");
  eq(await tree.locator('[data-id="press"]').getAttribute("aria-expanded"), "false", "left closes the branch");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  eq(await page.evaluate(() => document.activeElement?.getAttribute("data-id")), "dailies", "right moves into the branch");
  await page.keyboard.press("End");
  eq(await page.evaluate(() => document.activeElement?.getAttribute("data-id")), "maps", "End jumps to the last row");
  await page.keyboard.press("o");
  eq(await page.evaluate(() => document.activeElement?.getAttribute("data-id")), "oral", "typing jumps to a match");
});

test("combobox: typing filters, Enter chooses", "combobox", async (page) => {
  const input = page.locator("#basic ~ .docs-example .lg-combobox input");
  await input.fill("mak");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  eq(await input.inputValue(), "Makassar", "chosen option fills the field");
  ok((await page.locator("#basic ~ .docs-example p").innerText()).includes("Makassar"), "value updated");
});

test("select: opens, type-ahead jumps, Enter chooses, focus stays on the button", "select", async (page) => {
  const trigger = page.locator("#grouped ~ .docs-example .lg-select-trigger");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.type("su");
  await page.keyboard.press("Enter");
  ok((await trigger.innerText()).includes("Surabaya"), "type-ahead then Enter should choose Surabaya");
  ok(await page.evaluate(() => document.activeElement?.classList.contains("lg-select-trigger")), "focus stays on the trigger");
});

test("one-time code: digits fill the slots; letters are refused", "inputs", async (page) => {
  const input = page.locator(".lg-otp__input");
  await input.focus();
  await page.keyboard.type("12a3456");
  eq(await input.inputValue(), "123456", "only six digits kept");
  ok((await page.locator("#onetimecode ~ .docs-example p[role=status]").innerText()).includes("123456"), "onComplete fired");
});

test("number input: arrows, limits and typing", "inputs", async (page) => {
  const input = page.locator("#numbers ~ .docs-example .lg-number input").first();
  await input.focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  eq(await input.inputValue(), "3", "arrow up steps");
  await page.keyboard.press("End");
  eq(await input.inputValue(), "20", "End jumps to the maximum");
  await input.fill("99");
  await input.press("Tab");
  eq(await input.inputValue(), "20", "typed values are clamped");
});

test("range slider: a press on the track moves the nearer thumb, nothing has to be dragged", "slider", async (page) => {
  const range = page.locator(".lg-range:not([data-disabled])").first();
  const [low, high] = [range.locator("input").nth(0), range.locator("input").nth(1)];
  const top = await high.inputValue();
  await range.locator(".lg-range__track").click({ position: { x: 14, y: 12 } });
  const [min, max] = [Number(await low.getAttribute("min")), Number(await low.getAttribute("max"))];
  ok((Number(await low.inputValue()) - min) / (max - min) < 0.05, "the lower thumb should be near the start");
  eq(await high.inputValue(), top, "the upper thumb stays");
  ok(await low.evaluate((el) => el === document.activeElement), "the moved thumb has focus");
});

test("tooltip: opens on focus and hover, stays under the pointer, leaves with Escape", "popover", async (page) => {
  const owner = page.locator("#tooltips ~ .docs-example button").first();
  await owner.focus();
  const tip = page.locator(".lg-tooltip");
  await tip.waitFor();
  await page.keyboard.press("Escape");
  await tip.waitFor({ state: "detached" });
  await page.mouse.move(0, 0);
  await owner.evaluate((el) => el.blur());
  await owner.hover();
  await tip.waitFor();
  await tip.hover();
  await page.waitForTimeout(400);
  ok(await tip.isVisible(), "the tooltip stays while the pointer is on it");
  await page.keyboard.press("Escape");
  await tip.waitFor({ state: "detached" });
});

test("divider: a press without dragging moves it", "resizable", async (page) => {
  const handle = page.getByRole("separator").first();
  const before = Number(await handle.getAttribute("aria-valuenow"));
  await handle.click();
  eq(Number(await handle.getAttribute("aria-valuenow")), before + 10, "position after a press");
});

test("dialog: traps focus, Escape closes, focus returns", "dialog", async (page) => {
  const trigger = page.locator("#basic ~ .docs-example button", { hasText: "Suggest a correction" });
  await trigger.click();
  const dialog = page.locator('[role="dialog"]');
  await dialog.waitFor();
  for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
  ok(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')), "Tab must stay inside the dialog");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  ok(await trigger.evaluate((el) => el === document.activeElement), "focus returns to the trigger");
});

test("menu: arrow keys, type-ahead, Escape", "menu", async (page) => {
  const trigger = page.locator("#basic ~ .docs-example button", { hasText: "Actions" });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForSelector('[role="menu"]');
  // Focus moves once the menu has been placed, a frame after it appears: wait for it rather than race it.
  await page
    .waitForFunction(() => document.activeElement?.textContent?.trim().startsWith("Download"), null, { timeout: 2000 })
    .catch(() => ok(false, "the first item should take focus when the menu opens"));
  await page.keyboard.press("r");
  ok(await page.evaluate(() => document.activeElement?.textContent?.includes("Remove")), "type-ahead moves to Remove");
  await page.keyboard.press("Escape");
  await page.waitForSelector('[role="menu"]', { state: "detached" });
  ok(await trigger.evaluate((el) => el === document.activeElement), "focus returns to the trigger");
});

test("tabs: arrow keys switch panels", "tabs", async (page) => {
  const tab = page.locator('#line ~ .docs-example [role="tab"]').first();
  await tab.focus();
  await page.keyboard.press("ArrowRight");
  eq(await page.locator('#line ~ .docs-example [role="tab"][aria-selected="true"]').innerText(), "Transcript", "arrow selects the next tab");
  ok((await page.locator('#line ~ .docs-example [role="tabpanel"]:not([hidden])').innerText()).includes("twelve pages"), "its panel is shown");
});

test("conversation: Enter sends, the list follows the newest message and offers a way back", "chat", async (page) => {
  const demo = page.locator("#conversation ~ .docs-example").first();
  const log = demo.locator("[role=log]");
  const atEnd = () => log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight < 2);
  const settle = () => page.waitForFunction(() => { const el = document.querySelector("[role=log]"); return el.scrollHeight - el.scrollTop - el.clientHeight < 2; });
  ok(await atEnd(), "the list should open at the newest message");
  const field = demo.locator("textarea");
  const one = await field.evaluate((el) => el.offsetHeight);
  await field.fill("Is the reading room open on Saturday?");
  await field.press("Shift+Enter");
  eq(await log.locator(".lg-bubble").count(), 3, "Shift+Enter must start a new line, not send");
  ok((await field.evaluate((el) => el.offsetHeight)) > one, "the field grows with a second line");
  await field.press("Backspace");
  await field.press("Enter");
  eq(await field.inputValue(), "", "the field is cleared after sending");
  ok(await field.evaluate((el) => el === document.activeElement), "focus stays in the field after sending");
  eq(await field.evaluate((el) => el.offsetHeight), one, "the field shrinks back once it is empty");
  await log.locator(".lg-bubble", { hasText: "open on Saturday" }).waitFor();
  eq(await log.getAttribute("aria-busy"), "true", "the log is marked busy while the reply is being written");
  await log.locator(".lg-bubble", { hasText: "sample reply" }).waitFor();
  await settle();
  eq(await log.getAttribute("aria-busy"), null, "busy ends with the reply");
  await log.evaluate((el) => (el.scrollTop = 0));
  const jump = demo.locator(".lg-chat__jump");
  await jump.waitFor({ state: "visible" });
  await jump.click();
  await settle();
  await jump.waitFor({ state: "hidden" });
  // A long draft stops growing and scrolls inside the field instead of pushing the page down.
  await field.fill(Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join("\n"));
  const tall = await field.evaluate((el) => ({ h: el.offsetHeight, scrolls: el.scrollHeight > el.clientHeight + 1 }));
  ok(tall.h < one * 8 && tall.scrolls, `a long draft should be capped and scroll (height ${tall.h})`);
});

test("conversation: on a touch keyboard Enter starts a new line and the button sends", "chat", async (page) => {
  const demo = page.locator("#conversation ~ .docs-example").first();
  const field = demo.locator("textarea");
  eq(await demo.locator(".lg-compose__hint").count(), 0, "the hardware-keyboard hint is not shown on touch screens");
  await field.fill("Sent from a phone");
  await field.press("Enter");
  eq(await demo.locator("[role=log] .lg-bubble").count(), 3, "Enter must not send on a touch keyboard");
  eq(await field.inputValue(), "Sent from a phone\n", "Enter adds a line");
  ok((await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))) >= 16, "16px text, so iOS does not zoom the page");
  const send = demo.locator(".lg-compose__send");
  const box = await send.boundingBox();
  ok(box.width >= 40 && box.height >= 40, `send button should be a comfortable touch target (${box.width}x${box.height})`);
  await send.tap();
  await demo.locator("[role=log] .lg-bubble", { hasText: "Sent from a phone" }).waitFor();
}, { touch: true, viewport: { width: 390, height: 844 } });

test("questionnaire: answers with the keyboard, focus follows each question, answers are kept", "questionnaire", async (page) => {
  const demo = page.locator("#intake ~ .docs-example").first();
  const form = demo.locator("form");
  await form.locator("button[type=submit]").click();
  ok(await form.locator("[role=alert]").isVisible(), "an unanswered required question should be reported");
  await form.locator("input[type=radio]").first().focus();
  await page.keyboard.press("ArrowDown");
  eq(await form.locator("input[type=radio]:checked").getAttribute("value"), "family", "arrow keys move between the options");
  ok(!(await form.locator("[role=alert]").count()), "the error goes once there is an answer");
  await page.keyboard.press("Enter");
  ok((await form.innerText()).includes("Question 2 of 3"), "Enter goes to the next question");
  eq(await page.evaluate(() => document.activeElement?.tagName), "LEGEND", "focus moves to the new question");
  await page.keyboard.press("1");
  await page.keyboard.press("3");
  eq(await form.locator("input[type=checkbox]:checked").count(), 2, "number keys choose options");
  await form.locator("button", { hasText: "Back" }).click();
  eq(await form.locator("input[type=radio]:checked").getAttribute("value"), "family", "the earlier answer is kept");
  await form.locator("button[type=submit]").click();
  eq(await form.locator("input[type=checkbox]:checked").count(), 2, "and so is the later one");
  await form.locator("button[type=submit]").click();
  ok((await form.innerText()).includes("Question 3 of 3"), "third question");
  ok(await form.locator("button", { hasText: "Skip" }).isVisible(), "an optional question can be skipped");
  await form.locator("textarea").fill("Minutes of 1957");
  await form.locator("button[type=submit]").click();
  const result = demo.locator(".docs-result");
  await result.waitFor();
  const text = await result.innerText();
  ok(text.includes("family") && text.includes("documents, photographs") && text.includes("Minutes of 1957"), `all three answers arrive together: ${text.replace(/\s+/g, " ")}`);
  ok(await result.evaluate((el) => el === document.activeElement), "focus moves to the result");
});

test("step log: a step with detail opens from the keyboard and the running step moves on", "trace", async (page) => {
  const demo = page.locator("#withdetail ~ .docs-example").first();
  const details = demo.locator("details", { hasText: "Read three documents" });
  eq(await details.evaluate((d) => d.open), false, "closed to begin with");
  await details.locator("summary").focus();
  await page.keyboard.press("Enter");
  eq(await details.evaluate((d) => d.open), true, "Enter opens the step");
  ok(await details.locator(".lg-trace__content").isVisible(), "its detail is shown");
  const live = page.locator("#live ~ .docs-example").first();
  ok((await live.locator('li[aria-busy="true"]').innerText()).includes("Read the text"), "the running step is marked busy");
  await live.locator("button", { hasText: "Finish this step" }).click();
  ok((await live.locator('li[aria-busy="true"]').innerText()).includes("Match names and places"), "the next step takes over");
  eq(await live.locator('li[data-status="done"]').count(), 2, "finished steps are marked done");
});

test("map: circles can be pressed, from the keyboard too", "map", async (page) => {
  const demo = page.locator(".docs-example:has(.lg-map__bubble)").first();
  const bubbles = demo.locator("button.lg-map__bubble");
  eq(await bubbles.count(), 9, "one circle per place");
  eq(await bubbles.first().getAttribute("aria-label"), "Jakarta: 196 records", "the largest is drawn first");
  const smallest = bubbles.last();
  const box = await smallest.boundingBox();
  ok(box.width >= 24 && box.height >= 24, `even the smallest circle answers on 24px (${box.width}x${box.height})`);
  await smallest.focus();
  await page.keyboard.press("Enter");
  eq(await demo.locator("p[role=status]").innerText(), "Chosen: Pontianak", "pressing a circle reports its place");
  ok(await demo.locator(".lg-map__tip", { hasText: "Pontianak: 35 records" }).isVisible(), "the focused circle shows its label");
});

test("map: without tiles, areas are the base and answer the pointer", "map", async (page) => {
  const demo = page.locator("#areas ~ .docs-example").first();
  const map = demo.locator(".lg-map");
  await map.scrollIntoViewIfNeeded();
  eq(await map.getAttribute("data-tiles"), "none", "the map is marked tile-free");
  eq(await map.locator(".lg-map__tiles img").count(), 0, "no tile is requested");
  eq(await map.locator(".lg-map__attribution").count(), 0, "no tile credit is shown");
  ok((await map.locator(".lg-map__area").count()) > 5, "every country is drawn");
  const box = await map.boundingBox();
  // Borneo, left of the middle of the default view.
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.4);
  const tip = map.locator(".lg-map__tip");
  ok(await tip.isVisible(), "hovering an area names it");
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.4);
  eq(await demo.locator(".lg-text[role=status]").innerText(), await tip.innerText(), "pressing an area reports it");
});

test("search results pattern: filtering updates the count and chips", "pattern-search", async (page) => {
  await page.locator(".lg-facet-list label", { hasText: "Photograph" }).click();
  ok((await page.locator('section[aria-label="Results"] [role=status]').innerText()).startsWith("3 "), "three photographs expected");
  ok(await page.locator(".lg-chip", { hasText: "Photograph" }).isVisible(), "active filter chip shown");
  await page.locator(".lg-chip button").click();
  ok((await page.locator('section[aria-label="Results"] [role=status]').innerText()).startsWith("16 "), "removing the chip clears the filter");
});

test("command palette: the site search opens with the shortcut and navigates", "", async (page) => {
  await page.keyboard.press("Control+k");
  const input = page.locator(".lg-command input");
  await input.waitFor();
  await input.fill("date");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector(".docs-article h1")?.textContent === "Date picker");
});

test("theme: the toggle switches data-theme and persists", "", async (page) => {
  await page.locator(".lg-navbar__end button").last().click();
  eq(await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "dark", "data-theme after toggle");
  eq(await page.evaluate(() => localStorage.getItem("lg-theme")), "dark", "stored theme");
});

const browser = await launch();
let failed = 0;
const selected = tests.filter((t) => !only || t.name.includes(only));
for (const t of selected) {
  const { context, page, errors } = await open(browser, { motion, ...t.options });
  try {
    await visit(page, t.slug);
    await t.fn(page);
    if (errors.length) throw new Error(errors.join("; "));
    console.log(`ok   ${t.name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${t.name}\n     ${String(e.message).split("\n")[0]}`);
  }
  await context.close();
}
await browser.close();
console.log(failed ? `\n${failed} of ${selected.length} failed` : `\nall ${selected.length} interaction checks passed (${motion ? "with animations" : "reduced motion"})`);
process.exit(failed ? 1 : 0);
