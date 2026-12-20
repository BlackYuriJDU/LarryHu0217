// From the repository root in a blank Playwright CLI session, run
// playwright-cli run-code --filename=tests/inspector-workflow-count.js
async page => {
  const origin="https://inspector.invalid/";
  const prefix="https://api.github.com/repos/example/widgets/";
  const sha="a".repeat(40);
  const pr="https://github.com/example/widgets/pull/7";
  const expect=(value,message)=>{ if (!value) throw Error(message); };
  let size, calls;
  const mock=async route=>{
    const url=route.request().url().split("?")[0];
    if (url===origin) return route.fulfill({path:"docs/oss-triage/index.html",contentType:"text/html"});
    if (!url.startsWith(prefix) || route.request().method()!=="GET") return route.abort();
    calls++;
    const data={
      "pulls/7":{number:7,title:"Example",state:"open",mergeable:true,mergeable_state:"clean",
        head:{ref:"feature",sha,repo:{id:1}},base:{ref:"main",repo:{id:2}}},
      "pulls/7/reviews":[],
      ["commits/"+sha+"/check-runs"]:{total_count:0,check_runs:[]},
      ["commits/"+sha+"/status"]:{total_count:0,sha,statuses:[]},
      "actions/runs":{total_count:size,workflow_runs:Array.from({length:Math.min(size,3)},(_,i)=>({
        id:i+10,workflow_id:i+1,run_number:1,run_attempt:2,head_branch:"feature",head_sha:sha,
        head_repository:{id:1},repository:{id:2},event:"pull_request",pull_requests:[],
        status:"completed",conclusion:"action_required"
      }))},
      "issues/8":{number:8,title:"Issue",state:"open",assignees:[]},
      "issues/8/timeline":[]
    }[url.slice(prefix.length)];
    return data ? route.fulfill({json:data,headers:{"access-control-allow-origin":"*"}}) : route.abort();
  };
  const count=page.locator(".workflow-count");
  const link=page.getByRole("link",{name:"Open workflow run",exact:true});
  const inspect=async input=>{
    calls=0;
    await page.locator("#target").fill(input);
    await page.locator("#submit").click();
    await page.locator("#report aside").waitFor({timeout:4000});
  };
  await page.route("**/*",mock);
  try {
    for (const width of [1280,375,320]) {
      await page.setViewportSize({width,height:900});
      await page.goto(origin);
      await page.locator('[data-sample="pull"]').click();
      expect(await count.count()===0,"Example must omit count");
      for (size of [3,1,0,4]) {
        await inspect(pr);
        expect(calls===6,"Unexpected request count");
        if (size===0 || size===4) {
          expect(await count.count()===0 && await link.count()===0,"Empty or incomplete list");
          continue;
        }
        expect(await count.innerText()===(size===1?"1 workflow":"3 workflows"),"Workflow count");
        expect(await link.getAttribute("aria-describedby")===await count.getAttribute("id"),"Accessible count");
        expect(await link.getAttribute("href")==="https://github.com/example/widgets/actions/runs/10/attempts/2","Wrong first attempt");
        await link.focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
        expect(await link.evaluate(a=>a===document.activeElement),"Keyboard navigation");
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Overflow");
      }
      await inspect("example/widgets#8");
      expect(await count.count()===0 && await link.count()===0,"Issue must omit count");
    }
    return "PASS workflow count, links, keyboard, incomplete results, issues and examples at 1280, 375 and 320 pixels";
  } finally {
    await page.unroute("**/*",mock);
  }
}
