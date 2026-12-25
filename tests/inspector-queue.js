// From the repository root, use a blank Playwright CLI session and run
// playwright-cli run-code --filename=tests/inspector-queue.js
// The page and all GitHub reads are local fixtures.
async page => {
  const origin = "https://queue.invalid/";
  const prefix = "https://api.github.com/repos/example/widgets/";
  const pr = "https://github.com/example/widgets/pull/";
  const issue = "https://github.com/example/widgets/issues/8";
  const pair = [pr+"7",pr+"9"].join("\n");
  const requests = [], unexpected = [];
  const expect = (ok,message) => { if (!ok) throw Error(message); };
  let head, mode, resume, started, outcomes;
  const mock = async route => {
    const request = route.request(), url = request.url().split("?")[0];
    if (url === origin) return route.fulfill({path:"docs/oss-triage/index.html",contentType:"text/html"});
    if (request.method() !== "GET" || !url.startsWith(prefix)) {
      unexpected.push(url);
      return route.abort();
    }
    const path = url.slice(prefix.length);
    requests.push(path);
    const headers = {"access-control-allow-origin":"*"};
    const number = Number(path.split("/")[1]);
    if (path === "pulls/7/reviews" && mode === "partial") return route.fulfill({status:503,headers});
    if (path === "pulls/7" && mode === "limit") return route.fulfill({status:429,headers});
    if (path === "pulls/9" && mode === "wait") {
      await new Promise(resolve => { resume = resolve; started(); });
      return route.abort();
    }
    if (path.endsWith("/comments") && mode === "unavailable") return route.fulfill({status:503,headers});
    if (path.endsWith("/comments")) return route.fulfill({headers,json:number === 7 && mode !== "ambiguous" ?
      [{id:42,body:"This PR depends on #9"}] : [{id:43,body:"Related to #7"}]});
    const sha = number === 7 ? head : "b".repeat(40);
    if (path === "pulls/7" || path === "pulls/9") return route.fulfill({headers,json:{
      requested_teams:[],requested_reviewers:mode === "request" && number === 7 ? [{login:"reader"}] : [],
      number, title:number === 7 ? "Fix date picker keyboard navigation" : "Update installation instructions",
      ...(mode === "merged" && number === 9 ? {state:"closed",merged_at:"2026-01-01T00:00:00Z"} : {state:"open"}),head:{sha,ref:"feature"},base:{ref:"main"},mergeable:true,mergeable_state:"clean"
    }});
    if (path === "issues/8") return route.fulfill({headers,json:{number:8,title:"Issue",state:"open",assignees:[]}});
    if (path.endsWith("/timeline") || path.endsWith("/reviews")) return route.fulfill({headers,json:[]});
    if (outcomes && path.startsWith("commits/"+head+"/")) {
      if (path.endsWith("/check-runs")) {
        const runs = outcomes.map((result,i) => ({
          id:i+1,name:"job "+i,head_sha:head,status:result === "pending" ? "queued" : "completed",conclusion:result
        }));
        return route.fulfill({headers,json:{total_count:runs.length,check_runs:runs}});
      }
      if (path.endsWith("/status") && mode === "missing-status") return route.fulfill({status:503,headers});
      if (path.endsWith("/status")) return route.fulfill({headers,json:{sha:head,total_count:0,statuses:[]}});
    }
    if (path.endsWith("/check-runs")) return route.fulfill({headers,json:{total_count:0,check_runs:[]}});
    if (path.endsWith("/status")) return route.fulfill({headers,json:{
      sha:path.split("/")[1],total_count:1,statuses:[{id:1,context:"build",state:"success"}]
    }});
    unexpected.push(path);
    return route.abort();
  };
  const button = name => page.getByRole("button",{name,exact:true});
  const refresh = button("Refresh all");
  const row = n => page.locator(".queue-row").filter({hasText:"#"+n});
  const label = n => row(n).locator(".queue-change").innerText({timeout:2000});
  const done = () => refresh.waitFor({timeout:4000});
  const inspect = async input => {
    await page.locator("#target").fill(input);
    await button("Inspect").click();
    await row(7).waitFor({timeout:4000});
  };
  const scan = async () => {
    requests.length = 0;
    await refresh.click();
    await done();
  };
  await page.route("**/*",mock);
  try {
    await page.goto(origin);
    const order = button("Check merge order");
    const badge = page.locator(".queue-dependency");
    const ranking = () => page.locator(".queue-id,.queue-state").allTextContents();
    expect(await order.count() === 0 && await badge.count() === 0,"No demo dependency check");
    await page.setViewportSize({width:320,height:900});
    head = "a".repeat(40);
    for (const input of [pair, pair.split("\n").reverse().join("\n")]) {
      await inspect(input);
      const before = await ranking();
      requests.length = 0;
      await order.focus();
      await page.keyboard.press("Enter");
      const link = page.getByText("View supporting comment");
      await link.waitFor({timeout:2000});
      expect(await link.getAttribute("href") === pr+"7#issuecomment-42","Canonical conversation link");
      expect(requests.length === 2 && requests.every(x=>x.endsWith("/comments")),"Only two comment reads");
      expect(JSON.stringify(before) === JSON.stringify(await ranking()),"Ranking unchanged");
      expect(await badge.count() === 1 && await row(7).locator(".queue-dependency").innerText() === "May depend on #9","Only dependent row labeled");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),"Badge fits mobile");
      expect(await page.getByText("#7 may need to wait for #9").count() === 1,"Correct direction");
    }
    for (const failure of ["ambiguous","unavailable"]) {
      mode = failure;
      await order.click();
      await page.getByText(/No clear merge order|Merge order unknown/).waitFor({timeout:2000});
      expect(await badge.count() === 0,"Clear stale badge on " + failure);
      mode = "";
      await order.click();
      await badge.waitFor({timeout:2000});
    }
    mode = "merged";
    await scan();
    expect(await badge.count() === 0 && await order.count() === 0 && await page.getByText("View supporting comment").count() === 0,"Clear merged dependency");
    for (const width of [1280,761,375,320]) {
      await page.setViewportSize({width,height:900});
      await page.goto(origin);
      expect(await refresh.count() === 0 && await page.locator(".queue-change").count() === 0,"Demo controls");
      head = "a".repeat(40);
      mode = "";
      requests.length = 0;
      await inspect(pair);
      expect(requests.length === 10 && await label(7) === "First check","Initial PR pair");
      const turn = row(7).locator(".queue-turn");
      expect(await turn.innerText() === "Next person unclear","No actor from passing checks");
      mode = "request";
      await scan();
      expect(requests.length === 10 && await turn.innerText() === "Likely next: reviewer","Pending review request");
      mode = "";
      await scan();
      expect(await turn.innerText() === "Next person unclear","Queue retained stale reviewer");
      head = "c".repeat(40);
      requests.length = 0;
      await refresh.focus();
      await page.keyboard.press("Enter");
      await done();
      expect(requests.length === 10 && await label(7) === "New commit" && await label(9) === "No change","Pair refresh");
      expect(await refresh.evaluate(b => b === document.activeElement),"Restore keyboard focus");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),"Queue overflow");
      await page.keyboard.press("Tab");
      expect(await button("Team update").evaluate(b => b === document.activeElement),"Tab to preview");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      expect((await page.locator(".comparison").innerText()).includes("aaaaaaa → ccccccc"),"Detail comparison");
      const files = page.getByRole("link",{name:"Open Files changed"});
      expect(await files.getAttribute("href") === pr+"7/files","Diff destination");
      await button("Back to queue").click();
      expect(await label(7) === "New commit" && requests.length === 10,"Reopening must not advance history");
      requests.length = 0;
      await inspect([pair,issue,pr+"7/files"].join("\n"));
      const initial = requests.slice();
      expect(initial.length === 12 && await row(8).locator(".queue-change").count() === 0,"Mixed queue");
      await scan();
      expect(JSON.stringify(initial) === JSON.stringify(requests),"Refresh request sequence");
      mode = "partial";
      head = "d".repeat(40);
      await scan();
      expect(await label(7) === "Check incomplete" && await label(9) === "No change","Partial data");
      mode = "limit";
      await scan();
      expect(requests.length === 1 && (await row(9).innerText()).includes("Not checked"),"Rate limit must stop scan");
      mode = "";
      await scan();
      expect(await label(7) === "New commit" && await label(9) === "No change","Recovery after partial and limited reads");
      head = "e".repeat(40);
      mode = "wait";
      requests.length = 0;
      const paused = new Promise(resolve => { started = resolve; });
      await refresh.evaluate(b => { b.click(); b.click(); });
      await Promise.race([paused,page.waitForTimeout(3000)]);
      expect(resume && requests.length === 6 && requests.at(-1) === "pulls/9","Duplicate click or concurrent scan");
      expect(await button("Stop").evaluate(b => b === document.activeElement),"Keyboard access to Stop");
      await page.keyboard.press("Space");
      resume();
      resume = null;
      await done();
      expect(await label(7) === "New commit" && (await row(8).innerText()).includes("Not checked"),"Stop preserves completed PR");
      mode = "";
      await scan();
      expect(requests.length === 12 && await label(9) === "No change","Resume after cancellation");
      await page.reload();
      mode = "partial";
      await inspect(pair);
      expect(await label(7) === "Check incomplete" && await label(9) === "First check","Incomplete first read");
      mode = "";
      await scan();
      expect(await label(7) === "First check" && await label(9) === "No change","First complete read");

      // HorneroOS/qa #129 at d66901f had two passes and a skipped CodeRabbit check.
      for (const [results,summary,priority] of [
        [["success","success","skipped"],"2 passed · 1 skipped","Check results"],
        [["skipped","skipped"],"2 skipped","Check results"],
        [["failure","pending","skipped","neutral"],"1 failed · 1 pending · 1 skipped · 1 neutral","1 failure"],
        [["success","failure"],"1/2 passed","1 failure"],
        [[],"No results","No checks"]
      ]) {
        outcomes = results;
        await scan();
        const signal = row(7).locator(".queue-signal");
        expect(await signal.textContent() === summary,"Queue summary: "+summary);
        expect(await row(7).locator(".queue-state").textContent() === priority,"Queue priority: "+priority);
        expect(await row(9).locator(".check-ratio").textContent() === "1/1 passed","Passing row");
        expect(await signal.evaluate(s => s.scrollWidth <= s.clientWidth + 1),"Signal overflow at "+width);
        expect(requests.length === 10,"Extra requests for "+summary);
      }
      outcomes = ["success","skipped"];
      mode = "missing-status";
      await scan();
      expect(await row(7).locator(".queue-signal").textContent() === "Partial data","Incomplete check data");
      outcomes = undefined;
      mode = "";
    }
    expect(unexpected.length === 0,"Unexpected requests: "+unexpected.join(", "));
    return "PASS queue at 1280, 761, 375 and 320px. PR pair 10 GETs, mixed queue 12, rate limit 1, stop 6.";
  } finally {
    if (resume) resume();
    await page.unroute("**/*",mock);
  }
}
