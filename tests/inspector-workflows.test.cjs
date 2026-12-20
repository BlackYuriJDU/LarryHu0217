// node --test tests/inspector-workflows.test.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const html = readFileSync(join(__dirname, "../docs/oss-triage/index.html"), "utf8");
const script = html.split("<script>")[1].split("if (typeof module")[0];
const api = new Function("fetch", script + "\nreturn Triage;");
const sha = "a".repeat(40);
const pr = {number:7, title:"Example", state:"open", mergeable:true, mergeable_state:"clean",
  head:{sha,ref:"feature",repo:{id:12}},base:{ref:"main",repo:{id:34}}};
function run(id, fields={}) {
  return {id, workflow_id:id, run_number:10, run_attempt:1, status:"completed",
    conclusion:"action_required", event:"pull_request", head_branch:"feature", head_sha:sha,
    head_repository:{id:12}, repository:{id:34}, pull_requests:[], ...fields};
}
async function inspect(rows, {total=rows.length, checks=false, unavailable=false}={}) {
  const paths=[];
  const T=api(async (url,options)=>{
    const path=new URL(url).pathname;
    paths.push(path);
    assert.equal(options.method,"GET");
    assert.equal(options.credentials,"omit");
    if (path.endsWith("/pulls/7")) return Response.json(pr);
    if (path.endsWith("/check-runs")) return Response.json({total_count:0,check_runs:[]});
    if (path.endsWith("/status")) return Response.json({sha,total_count:checks?1:0,
      statuses:checks?[{id:1,context:"build",state:"success"}]:[]});
    if (path.endsWith("/reviews")) return Response.json([]);
    if (path.endsWith("/actions/runs")) return unavailable ? new Response(null,{status:503}) :
      Response.json({total_count:total,workflow_runs:rows});
    throw Error("Unexpected request");
  });
  const item=await T.read(T.parse("https://github.com/example/widgets/pull/7"),new AbortController().signal);
  assert.equal(paths.length,checks?5:6);
  assert.equal(paths.filter(p=>p.endsWith("/actions/runs")).length,checks?0:1);
  return item;
}

test("one or three matching workflows preserve the first eligible attempt link",async ()=>{
  const first=run(99,{run_attempt:2});
  for (const rows of [[first],[first,run(22,{pull_requests:[{number:7}]}),run(11)]]) {
    const result=await inspect(rows);
    assert.deepEqual(result.gaps,[]);
    assert.deepEqual(result.workflowHold,{
      url:"https://github.com/example/widgets/actions/runs/99/attempts/2",count:rows.length
    });
  }
});

test("only the latest unambiguous run per workflow can contribute",async ()=>{
  const rows=[
    run(1),run(2,{workflow_id:1,run_number:11,conclusion:"success"}),
    run(3),run(4,{workflow_id:3,run_number:10,run_attempt:2}),
    run(5),run(6,{workflow_id:5,run_number:0}),
    run(7),run(8,{workflow_id:7,run_number:11,run_attempt:3})
  ];
  for (const order of [rows,[...rows].reverse()]) {
    const item=await inspect(order);
    assert.equal(item.workflowHold.count,1);
    assert.match(item.workflowHold.url,/runs\/8\/attempts\/3$/);
  }
});

test("unrelated, invalid and non-actionable runs do not produce a count",async ()=>{
  const rows=[{head_branch:"another"},{head_sha:"b".repeat(40)},{repository:{id:99}},
    {head_repository:{id:99}},{pull_requests:[{number:8}]},{event:"push"},
    {run_attempt:0},{conclusion:"failure"},{status:"queued"},{workflow_id:null}]
    .map((fields,i)=>run(i+1,fields));
  for (const counts of [[],rows]) {
    const item=await inspect(counts);
    assert.deepEqual(item.gaps,[]);
    assert.equal(item.workflowHold,null);
  }
});

test("incomplete workflow results never show a partial count",async ()=>{
  for (const item of [await inspect([run(1)],{total:2}),await inspect([run(1)],{unavailable:true}),
                     await inspect([run(1),run(1,{run_attempt:2})])]) {
    assert.match(item.gaps.join(" "),/Workflow runs unavailable/);
    assert.equal(item.workflowHold,null);
  }
});

test("visible checks still skip the workflow lookup",async ()=>{
  const item=await inspect([run(1)],{checks:true});
  assert.deepEqual(item.gaps,[]);
  assert.equal(item.workflowHold,null);
});
