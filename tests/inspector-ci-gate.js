// From the repository root, open a blank Playwright CLI session and run
// playwright-cli run-code --filename=tests/inspector-ci-gate.js
// The page and every API response are local. No login or live PR is needed.
// Counts mirror Stoa #3753 at b0a147c (24 passed, 16 skipped, 1 neutral, ci-gate passed)
// and Stoa #3770 at 01c2f47 (four failures including ci-gate).
async page => {
  const origin = "https://inspector.invalid/";
  const pr = "https://github.com/example/widgets/pull/7";
  const sha = "b".repeat(40);
  let runs;
  const expect = (value, message) => { if (!value) throw new Error(message); };
  let id = 0;
  const job = (name, conclusion, status = "completed") => {
    id += 1;
    return {id, name, head_sha:sha, status, conclusion: status === "completed" ? conclusion : null,
      html_url:"https://github.com/example/widgets/actions/runs/900/job/" + id};
  };
  const many = (prefix, n, conclusion) => Array.from({length:n}, (_, i) => job(prefix + " " + (i + 1), conclusion));
  const mock = async route => {
    const url = route.request().url().split("?")[0];
    if (url === origin) return route.fulfill({path:"docs/oss-triage/index.html", contentType:"text/html"});
    const prefix = "https://api.github.com/repos/example/widgets/";
    if (!url.startsWith(prefix) || route.request().method() !== "GET") return route.abort();
    const data = {
      "pulls/7": {number:7, title:"CI gate test", state:"open",
        head:{sha,ref:"feature"}, base:{ref:"main"}, mergeable:true, mergeable_state:"clean",
        requested_reviewers:[]},
      "pulls/7/reviews": [],
      ["commits/" + sha + "/check-runs"]:{total_count:runs.length,check_runs:runs},
      ["commits/" + sha + "/status"]:{sha,total_count:0,statuses:[]}
    }[url.slice(prefix.length)];
    if (!data) return route.abort();
    return route.fulfill({json:data,headers:{"access-control-allow-origin":"*"}});
  };
  const steps = page.locator("#report aside");
  const inspect = async () => {
    await page.getByRole("textbox",{name:/Public GitHub/}).fill(pr);
    await page.getByRole("button",{name:"Inspect",exact:true}).click();
    await page.locator("#report aside .step-title").first().waitFor({timeout:4000});
    return steps.innerText();
  };
  await page.route("**/*",mock);
  try {
    for (const width of [1280,375,320]) {
      await page.setViewportSize({width,height:900});
      await page.goto(origin);

      // Stoa #3753: passes, skips and one neutral result with a passing ci-gate.
      id = 0;
      runs = [job("ci-gate","success"), ...many("test",23,"success"), ...many("deploy",16,"skipped"), job("lint advisory","neutral")];
      let text = await inspect();
      expect(text.includes("24 passed · 16 skipped · 1 neutral. ci-gate passed. Check which jobs apply to your change."),"Breakdown with the gate must be shown");
      expect(!text.includes("Check inconclusive results"),"Passing gate case must not say inconclusive");
      expect(!/required|can merge|intentional/i.test(text.split("Check which jobs apply")[1].split("\n").slice(0,3).join(" ")),"The step must not claim requirements or mergeability");
      const gate = steps.getByRole("link",{name:"Open ci-gate"});
      expect(await gate.getAttribute("href") === runs[0].html_url,"Gate link must open the observed job");
      await gate.focus();
      expect(await gate.evaluate(a => document.activeElement === a),"Gate link must take keyboard focus");
      expect(await steps.getByRole("button",{name:"Show other checks"}).count() === 1,"Show other checks must stay");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Gate step overflows at " + width);

      // Stoa #3770: four failures including ci-gate keep the failure first.
      id = 0;
      runs = [job("ci-gate","failure"), job("test 1","failure"), job("test 2","failure"), job("lint","failure"),
        ...many("build",5,"success"), ...many("deploy",3,"skipped")];
      text = await inspect();
      expect(!text.includes("Check which jobs apply"),"Failures must not get the quiet breakdown");
      expect(/fail/i.test(await page.locator("#report aside .step-title").first().innerText()),"A failure must lead Next steps");

      // No clear gate: counts only, no job named or linked.
      id = 0;
      runs = [...many("test",3,"success"), ...many("deploy",2,"skipped")];
      text = await inspect();
      expect(text.includes("3 passed · 2 skipped. Check which jobs apply to your change."),"No gate shows counts only");
      const quietStep = steps.locator("li.step",{hasText:"Check which jobs apply"});
      expect(await quietStep.getByRole("link").count() === 0,"No gate link without a gate");

      // Two gates are ambiguous: counts only.
      id = 0;
      runs = [job("ci-gate","success"), job("merge_gate","success"), job("docs","neutral")];
      text = await inspect();
      expect(text.includes("2 passed · 1 neutral. Check which jobs apply to your change."),"Ambiguous gates show counts only");

      // All skipped: no pass, so the inconclusive warning stays.
      id = 0;
      runs = many("deploy",4,"skipped");
      text = await inspect();
      expect(text.includes("Check inconclusive results"),"All skipped stays inconclusive");

      // Unknown results keep the inconclusive warning even next to a passing gate.
      id = 0;
      runs = [job("ci-gate","success"), job("odd","stale_weird")];
      text = await inspect();
      expect(text.includes("Check inconclusive results") && !text.includes("Check which jobs apply"),"Unknown stays inconclusive");

      // All passing is unchanged.
      id = 0;
      runs = [job("ci-gate","success"), ...many("test",2,"success")];
      text = await inspect();
      expect(!text.includes("Check which jobs apply") && !text.includes("Check inconclusive results"),"All passing is unchanged");

      // Pending keeps its own step.
      id = 0;
      runs = [job("ci-gate","success"), job("deploy","skipped"), job("test","", "in_progress")];
      text = await inspect();
      expect(text.includes("Wait for pending checks") && !text.includes("Check which jobs apply"),"Pending keeps its warning");

      // Missing results keep the workflow-status step.
      runs = [];
      text = await inspect();
      expect(text.includes("Check workflow status") && !text.includes("Check which jobs apply"),"Missing results keep their step");
    }
    return "PASS ci-gate breakdown, failures, no gate, ambiguous, all skipped, unknown, all passing, pending and missing at 1280, 375 and 320 pixels";
  } finally {
    await page.unroute("**/*",mock);
  }
}
