// Local Playwright fixture. All browser requests are intercepted.
async page => {
  const origin = "https://inspector.invalid/", prefix = "https://api.github.com/repos/example/widgets/";
  const url = "https://github.com/example/widgets/pull/7", sha = "a".repeat(40);
  const open = {url,head:sha,demo:false,unresolved_threads:1,unresolved_thread_ids:["t"],
    unresolved_thread_urls:{t:url+"#discussion_r123"},outdated_thread_ids:["t"]};
  const resolved = {...open,unresolved_threads:0,unresolved_thread_ids:[],unresolved_thread_urls:{},outdated_thread_ids:[]};
  const expect = (ok,msg) => { if (!ok) throw Error(msg); };
  let failed = false, requests = 0;
  const unexpected = [];
  const mock = route => {
    const request = route.request(), address = request.url().split("?")[0];
    if (address === origin) return route.fulfill({path:"docs/oss-triage/index.html",contentType:"text/html"});
    const headers = {"access-control-allow-origin":"*"};
    const path = address.slice(prefix.length);
    const data = {
      "pulls/7":{number:7,title:"Threads",head:{sha,ref:"feature"},base:{ref:"main"},state:"open",
        mergeable:true,mergeable_state:"clean",requested_reviewers:[],requested_teams:[]},
      "pulls/7/reviews":[],
      ["commits/"+sha+"/check-runs"]:{total_count:0,check_runs:[]},
      ["commits/"+sha+"/status"]:{sha,total_count:1,statuses:[{id:1,context:"ci",state:"success"}]}
    }[path];
    if (!address.startsWith(prefix) || request.method() !== "GET" || !data) {
      unexpected.push(address);
      return route.abort();
    }
    requests++;
    if (failed && path === "pulls/7/reviews") return route.fulfill({status:500,headers,json:{}});
    return route.fulfill({headers,json:data});
  };
  const reviews = page.locator('.tab[data-tab="people"]'), panel = page.locator(".threads");
  const input = panel.locator("input"), state = panel.getByRole("status"), links = state.locator("a");
  const load = async (data,expected) => {
    const before = requests;
    const contents = typeof data === "string" ? data : JSON.stringify(data);
    await input.setInputFiles({name:"brief.json",mimeType:"application/json",buffer:Buffer.from(contents)});
    await state.getByText(expected,{exact:false}).first().waitFor({timeout:3000});
    expect(requests === before,"File read caused a request");
  };
  await page.route("**/*",mock);
  try {
    for (const width of [1280,375,320]) {
      failed = false;
      await page.setViewportSize({width,height:900});
      await page.goto(origin);
      await page.locator('[data-sample="pull"]').click();
      expect(await panel.count() === 0,"No file import on examples");
      await page.locator("#target").fill(url);
      await page.getByRole("button",{name:"Inspect",exact:true}).click();
      await reviews.click();
      const action = page.locator("aside ol").first(), initial = await action.innerText();
      expect((await state.innerText()).includes("unavailable"),"No evidence should mean unknown");
      expect(await page.getByRole("link",{name:"PR conversation",exact:true}).count() === 1,"Reuse #92 link");
      await panel.locator("summary").focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      expect(await input.evaluate(e=>document.activeElement===e),"File input must be keyboard accessible");
      await load(open,"Outdated line");
      expect(await links.getAttribute("href") === open.unresolved_thread_urls.t,"Wrong discussion");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
        document.querySelector(".threads").scrollWidth<=document.querySelector(".threads").clientWidth+1),"Threads overflow");
      await page.locator('.tab[data-tab="main"]').click();
      expect(!(await panel.isVisible()),"Hide threads on Checks");
      await reviews.click();
      expect(await links.count() === 1,"Tab switch lost snapshot");
      expect(await action.innerText() === initial,"Thread snapshot changed recommendations");
      await page.getByRole("button",{name:"Refresh results"}).click();
      await reviews.click();
      expect(await links.count() === 0 && (await state.innerText()).includes("unavailable"),"Same-head refresh retained data");
      await panel.locator("summary").click();
      await load(resolved,"No unresolved threads reported");
      await load("{","Choose a complete");
      await load(open,"Outdated line");
      await load("x".repeat(1048577),"Choose a file");
      expect(await links.count() === 0,"Bad file retained a link");
      // Hold a read until after a second file finishes. The stale import must lose.
      const deferOpen = async () => {
        await page.evaluate(() => {
          const read = File.prototype.text;
          File.prototype.text = function () {
            File.prototype.text = read;
            return new Promise(resolve => { window.finishRead = async () => resolve(await read.call(this)); });
          };
        });
        await load(open,"Reading local brief");
      };
      const finishRead = async () => {
        await page.evaluate(async () => {
          await window.finishRead();
          delete window.finishRead;
        });
      };
      await deferOpen();
      await load(resolved,"No unresolved threads reported");
      await finishRead();
      expect((await state.innerText()).includes("No unresolved threads reported"),"Late read replaced newer snapshot");
      await load(open,"Outdated line");
      await panel.getByRole("button",{name:"Clear snapshot"}).click();
      expect(await links.count() === 0,"Manual clear retained links");
      await load(resolved,"No unresolved threads reported");
      await deferOpen();
      failed = true;
      await page.getByRole("button",{name:"Refresh results"}).click();
      await reviews.click();
      await finishRead();
      expect((await state.innerText()).includes("unavailable") && await links.count() === 0,"Failed refresh retained state");
      expect(await panel.getByRole("link").getAttribute("href") === url,"Missing GitHub fallback");
    }
    expect(!unexpected.length,"Unexpected requests");
    return "PASS local snapshot import, refresh, invalidation, keyboard and layout at 1280, 375 and 320px";
  } finally { await page.unroute("**/*",mock); }
}
