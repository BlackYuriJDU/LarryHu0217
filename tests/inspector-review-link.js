// From the repository root, open a blank Playwright CLI session and run
// playwright-cli run-code --filename=tests/inspector-review-link.js
// The page and every API response are local. No login or live PR is needed.
async page => {
  const origin = "https://inspector.invalid/";
  const pr = "https://github.com/example/widgets/pull/7";
  const sha = "a".repeat(40);
  const reviewLink = pr + "#pullrequestreview-42";
  let gate, requested, commit;
  const expect = (value, message) => { if (!value) throw new Error(message); };
  const mock = async route => {
    const url = route.request().url().split("?")[0];
    if (url === origin) return route.fulfill({path:"docs/oss-triage/index.html", contentType:"text/html"});
    const prefix = "https://api.github.com/repos/example/widgets/";
    if (!url.startsWith(prefix) || route.request().method() !== "GET") return route.abort();
    const data = {
      "issues/8": {number:8,title:"Issue",state:"open",assignees:[]},
      "issues/8/timeline": [],
      "pulls/7": {number:7, title:"Review link test", state:"open",
        head:{sha,ref:"feature"}, base:{ref:"main"}, mergeable:true, mergeable_state:gate,
        requested_reviewers:requested ? [{login:"reader"}] : []},
      "pulls/7/reviews": [
        {id:41,state:"APPROVED",commit_id:sha,user:{id:1,login:"approver"}},
        {id:42,state:"COMMENTED",commit_id:commit,user:{id:2,login:"commenter"}}
      ],
      ["commits/" + sha + "/check-runs"]:{total_count:0,check_runs:[]},
      ["commits/" + sha + "/status"]:{sha,total_count:1,statuses:[{id:1,context:"build",state:"success"}]}
    }[url.slice(prefix.length)];
    if (!data) return route.abort();
    return route.fulfill({json:data,headers:{"access-control-allow-origin":"*"}});
  };
  const next = page.locator("#report aside");
  const files = page.getByRole("link",{name:"Open Files changed",exact:true});
  const links = () => next.locator("a").evaluateAll(nodes => nodes.map(a => a.href));
  const refresh = async () => {
    await page.getByRole("button",{name:"Refresh results"}).click();
    await next.locator(".step-title").first().waitFor({timeout:4000});
  };
  await page.route("**/*",mock);
  try {
    for (const width of [1280,375]) {
      gate = "clean";
      requested = true;
      commit = sha;
      await page.setViewportSize({width,height:900});
      await page.goto(origin);
      await page.locator('[data-sample="pull"]').click();
      expect(await files.count() === 0,"Fictional PR must not link to a diff");
      await page.getByRole("textbox",{name:/Public GitHub/}).fill(pr + "/files?diff=split#top");
      await page.getByRole("button",{name:"Inspect",exact:true}).click();
      await next.locator(".step-title").first().waitFor({timeout:4000});
      expect((await links()).includes(reviewLink),"Missing clean PR review link");
      expect(await files.count() === 1 && await files.getAttribute("href") === pr + "/files","Expected one canonical diff link");
      expect(await next.locator("ol a").first().getAttribute("href") === pr,"Review request must remain first");
      const warning = page.locator("#report .merge-notice");
      expect((await warning.innerText()).includes("Merge requirements unverified"),"Missing anonymous warning");
      expect(await warning.locator("a").getAttribute("href") === pr,"Wrong merge box link");
      await warning.locator("summary").click();
      const cmd = await warning.locator("code").innerText();
      expect(cmd.includes(pr) && cmd.includes(sha) && cmd.includes("HEAD_MOVED"),"Command is not pinned to the displayed PR");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Command overflows viewport");
      gate = "blocked";
      await refresh();
      expect(await warning.count() === 0,"Explicit block must replace the fallback");
      expect((await next.locator(".step-title").first().innerText()).includes("Merge blocked"),"Block must come first");
      expect((await next.innerText()).includes("Requested reviewer"),"Lost reviewer request");
      expect((await links()).filter(href => href === reviewLink).length === 1,"Expected one current review link on blocked PR");
      requested = false;
      await refresh();
      expect((await links()).includes(reviewLink),"Lost current comment without a pending request");
      commit = "b".repeat(40);
      await refresh();
      expect(!(await links()).includes(reviewLink),"Prior commit comment was promoted");
      expect((await next.innerText()).includes("Merge blocked"),"Lost block after review changed");
      await page.getByRole("textbox",{name:/Public GitHub/}).fill("example/widgets#8");
      await page.getByRole("button",{name:"Inspect",exact:true}).click();
      await next.getByText("Search for duplicates").waitFor({timeout:4000});
      expect(await files.count() === 0,"Issue must not retain the PR diff link");
    }
    return "PASS review links at 1280 and 375 pixels";
  } finally {
    await page.unroute("**/*",mock);
  }
}
