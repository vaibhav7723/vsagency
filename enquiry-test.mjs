import { chromium } from "playwright";
if (!process.env.TEST_URL?.startsWith("http://127.0.0.1:"))
  throw Error("Use local test instance");
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.goto(process.env.TEST_URL + "/contact?utm_source=qa&package=Starter");
  await p.waitForFunction(
    () => document.querySelector("[name=package]").value === "Starter",
  );
  for (const f of "name mobile whatsapp email business industry city budget features callback description".split(
    " ",
  )) {
    await p.fill(
      "input[name=" + f + "]",
      f === "email"
        ? "qa@example.org"
        : ["mobile", "whatsapp"].includes(f)
          ? "0000000000"
          : "QA sample",
    );
  }
  await p.check("[type=checkbox]");
  await p.getByText("Submit enquiry").click();
  await p.waitForFunction(
    () =>
      document
        .querySelector("[role=status]")
        .textContent.includes("Enquiry saved"),
    null,
    { timeout: 6000 },
  );
  console.log(await p.locator("[role=status]").innerText());
} finally {
  await b.close();
}
