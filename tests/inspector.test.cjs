// node --test tests/inspector.test.cjs. All GitHub responses are fictional.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const html = readFileSync(join(__dirname, "../docs/oss-triage/index.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];
const api = new Function("fetch", script.split("if (typeof module")[0] + "\nreturn Triage;");

test("inline script matches the page policy", () => {
  const digest = createHash("sha256").update(script).digest("base64");
  assert.ok(html.includes("script-src 'sha256-" + digest + "';"));
});

const sha = "a".repeat(40);
const url = "https://github.com/example/widgets/pull/7";
async function inspect(gate, fields={}, state="success") {
  const triage = api(async address => {
    const path = new URL(address).pathname;
    if (path.endsWith("/pulls/7")) return Response.json({
      number:7, title:"Demo", head:{sha,ref:"test"},base:{ref:"main"},
      state:"open",mergeable:true,mergeable_state:gate,...fields
    });
    if (path.endsWith("/reviews")) return Response.json([
      {id:12,user:{id:2,login:"reviewer"},state:"APPROVED",commit_id:sha}
    ]);
    if (path.endsWith("/check-runs")) return Response.json({total_count:0,check_runs:[]});
    if (path.endsWith("/status")) return Response.json({
      sha,total_count:1,statuses:[{id:1,context:"build",state}]
    });
    throw Error("Unexpected request");
  });
  const item = await triage.read(triage.parse(url),new AbortController().signal);
  assert.deepEqual(item.gaps,[]);
  return item;
}
const T = api(() => { throw Error("Unexpected network access"); });
test("one approved PR with passing CI has distinct clean and blocked results", async () => {
  const a = await inspect("clean"), b = await inspect("blocked");
  assert.deepEqual(a.checks,b.checks);
  assert.deepEqual(a.people,b.people);
  assert.equal(T.priority(a).label,"Verify reviews");
  assert.equal(T.priority(b).label,"Merge blocked");
  assert.doesNotMatch(T.summary(a),/Merge blocked|ready to merge/i);
  assert.match(T.summary(b),/Merge blocked on GitHub/);
  assert.match(T.handoff([{item:b}]),/Merge blocked/);
});
test("conflicts and failures still have priority and preserve the block", async () => {
  for (const [item,label] of [[await inspect("blocked",{mergeable:false}),"Merge conflict"],
                            [await inspect("blocked",{},"failure"),"1 failure"]]) {
    assert.equal(T.priority(item).label,label);
    assert.match(T.handoff([{item}]),/Merge blocked/);
    assert.match(T.summary(item),/Merge blocked/);
  }
});
test("closed or merged PRs never inherit an old block", async () => {
  for (const merged_at of [null,"2026-12-18"]) {
    const item = await inspect("blocked",{state:"closed",merged_at});
    assert.equal(T.priority(item).label,merged_at ? "Merged" : "Closed");
    assert.doesNotMatch(T.summary(item),/Merge blocked/);
  }
});
test("other gates and uncertain conflict status stay distinct", async () => {
  assert.equal(T.priority(await inspect("behind")).label,"Behind target");
  assert.equal(T.priority(await inspect("unstable")).label,"Verify merge state");
  const item = await inspect("blocked",{mergeable:null});
  assert.match(T.summary(item),/Merge status unknown/);
  assert.match(T.summary(item),/Merge blocked/);
  assert.equal(T.priority(await inspect(null,{mergeable:null})).label,"Merge status unknown");
});
test("case-insensitive PR identity, no cross-repo, cross-number or sample comparisons", async () => {
  const compare=T.historyForTab(), item=await inspect("clean");
  assert.equal(compare({...item,sample:true}),null);
  assert.equal(compare(item),null);
  assert.equal(compare({...item,repo:"other/widgets"}),null);
  assert.equal(compare({...item,number:8}),null);
  assert.equal(compare({...item,kind:"issues"}),null);
  assert.deepEqual(compare({...item,repo:"Example/Widgets"}).lines,[]);
  assert.equal(T.historyForTab()(item),null);
});
test("partial reads do not replace the last complete check",async () => {
  const compare=T.historyForTab(), a=await inspect("clean"), b=await inspect("blocked");
  compare(a);
  assert.deepEqual(compare({...b,gaps:["missing"]}),{incomplete:true});
  assert.match(compare(b).lines.join(" "),/clean → blocked/);
  assert.deepEqual(compare(b).lines,[]);
});
test("same count replacements are detected while order changes are ignored",async () => {
  const compare=T.historyForTab(), a=await inspect("clean");
  a.requested=["@one","@two"];
  compare(a);
  assert.deepEqual(compare({...a,requested:["@two","@one"]}).lines,[]);
  const diff=compare({...a,checks:[{name:"new",state:"Passed"}],requested:["@one","@three"],
    people:[{...a.people[0],name:"another"}]});
  assert.equal(diff.lines.length,3);
  assert.doesNotMatch(diff.lines.join(" "),/@three|another/);
});
test("evict the oldest of six and distinguish heads with identical short prefixes",async () => {
  const compare=T.historyForTab(), a=await inspect("clean");
  for (let number=1;number<=6;number++) compare({...a,number});
  assert.equal(compare({...a,number:1}),null);
  const next=sha.slice(0,39)+"b";
  assert.ok(compare({...a,number:6,sha:next}).lines[0].includes(next));
});
