// From the repository root, open a blank Playwright CLI session and run
// playwright-cli run-code --filename=tests/inspector-zero-reviews.js
// The page and every API response are local. No login or live PR is needed.
async page => {
  const origin = "https://inspector.invalid/";
  const pr = "https://github.com/example/widgets/pull/7";
  const sha = "a".repeat(40);
  let reviews;
  const expect = (value, message) => { if (!value) throw new Error(message); };
  const mock = async route => {
    const url = route.request().url().split("?")[0];
    if (url === origin) return route.fulfill({path:"docs/oss-triage/index.html", contentType:"text/html"});
    const prefix = "https://api.github.com/repos/example/widgets/";
    if (!url.startsWith(prefix) || route.request().method() !== "GET") return route.abort();
    const path = url.slice(prefix.length);
    if (path === "pulls/7/reviews" && reviews === "fail") {
      return route.fulfill({status:500,json:{message:"Server Error"},headers:{"access-control-allow-origin":"*"}});
    }
    const data = {
      "issues/8": {number:8,title:"Issue",state:"open",assignees:[]},
      "issues/8/timeline": [],
      "pulls/7": {number:7, title:"Zero reviews test", state:"open",
        head:{sha,ref:"feature"}, base:{ref:"main"}, mergeable:true, mergeable_state:"clean",
        requested_reviewers:[]},
      "pulls/7/reviews": reviews,
      ["commits/" + sha + "/check-runs"]:{total_count:0,check_runs:[]},
      ["commits/" + sha + "/status"]:{sha,total_count:1,statuses:[{id:1,context:"build",state:"success"}]}
    }[path];
    if (!data) return route.abort();
    return route.fulfill({json:data,headers:{"access-control-allow-origin":"*"}});
  };
  const list = page.locator("#list-body");
  const inspect = async target => {
    await page.getByRole("textbox",{name:/Public GitHub/}).fill(target);
    await page.getByRole("button",{name:"Inspect",exact:true}).click();
    await page.locator("#report aside .step-title").first().waitFor({timeout:4000});
    await page.locator('.tab[data-tab="people"]').click();
  };
  await page.route("**/*",mock);
  try {
    for (const width of [1280,375]) {
      await page.setViewportSize({width,height:900});
      await page.goto(origin);

      // Conversation comments only: GitHub returns no submitted reviews.
      reviews = [];
      await inspect(pr);
      const empty = list.locator(".empty");
      expect((await empty.innerText()).includes("No submitted reviews. Check the PR conversation for other feedback."),"Zero reviews must point to the conversation");
      const conversation = empty.getByRole("link",{name:"PR conversation"});
      expect(await conversation.getAttribute("href") === pr,"Conversation link must use the validated PR URL");
      await conversation.focus();
      expect(await conversation.evaluate(a => document.activeElement === a),"Conversation link must take keyboard focus");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Zero reviews text overflows viewport");

      // A submitted review is listed as before and the zero-review line is gone.
      reviews = [{id:41,state:"APPROVED",commit_id:sha,user:{id:1,login:"approver"}}];
      await inspect(pr);
      expect(await list.locator(".empty").count() === 0,"A submitted review must not show the empty line");
      expect((await list.innerText()).includes("approver"),"Submitted review must be listed");

      // A failed fetch is unavailable data, not zero.
      reviews = "fail";
      await inspect(pr);
      const failed = await list.locator(".empty").innerText();
      expect(failed.includes("Review data could not be loaded"),"Failed fetch must say the data is unavailable");
      expect(!failed.includes("No submitted reviews"),"Failed fetch must not claim zero reviews");
      expect(await page.locator('.tab[data-tab="people"] .counter').innerText() === "?","Failed fetch keeps the unknown count");

      // Issues are unchanged.
      reviews = [];
      await inspect("example/widgets#8");
      expect((await list.locator(".empty").innerText()) === "No assignees listed.","Issue view must stay unchanged");
    }
    return "PASS zero reviews at 1280 and 375 pixels";
  } finally {
    await page.unroute("**/*",mock);
  }
}
