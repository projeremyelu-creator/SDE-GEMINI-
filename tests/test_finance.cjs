const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('app.js','utf8').split('function prochaine(')[0];
const ctx=vm.createContext({window:{supabase:{createClient:()=>({})}},localStorage:{getItem:()=>null,setItem:()=>{}},document:{},console});
vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run("cotisationAttendue({statut:'Nouvelle recrue',date_validation_recrue:'2026-12-01'}, '2026-12')"),0);
assert.equal(run("cotisationAttendue({statut:'Aspirant·e',date_validation_recrue:'2026-12-01'}, '2027-01')"),0);
assert.equal(run("cotisationAttendue({statut:'Membre'}, '2027-01')"),null);
assert.equal(run("cotisationAttendue({statut:'Nouvelle recrue',date_validation_recrue:'2027-01-01'}, '2027-01')"),1000);
assert.equal(run("cotisationAttendue({statut:'Nouvelle recrue',date_validation_recrue:'2027-01-15'}, '2027-01')"),0);
assert.equal(run("cotisationAttendue({statut:'Nouvelle recrue',date_validation_recrue:'2027-01-15'}, '2027-02')"),1000);
assert.equal(run("cotisationAttendue({statut:'Membre',date_validation_recrue:'2027-02-30'}, '2027-03')"),null);





console.log("7 finance eligibility tests passed");
