#!/usr/bin/env python3
"""Pilot loss-of-control and DAP tags for EU instruments.

Tags are analyst coding over existing verified rows. They do not change
source facts. Strict is reserved for explicit maximally severe and
permanent loss-of-control text, so this pilot is expected to find none.
"""
import csv, pathlib, collections
ROOT=pathlib.Path(__file__).resolve().parents[1]
rows=list(csv.DictReader(open(ROOT/'data/instruments.csv',encoding='utf-8')))
out=[]
for r in rows:
    text=(r['title']+' '+r['summary']+' '+r['themes']).lower()
    degree='deviation'; dap='deployment_context'; funcs='prevent;coordinate'; agent='assisted'; compute='none'; conf='medium'
    note='Ordinary AI governance or harm-prevention instrument; no explicit Bounded or Strict loss-of-control provision in the verified summary.'
    if any(k in text for k in ['national strategy','national ai strategy','ai strategy','strategic action plan','policy for the development','concept for the development','national plan','strategic vision','convergence plan','informational report','national approach','agenda nacional','blueprint','guidelines for artificial intelligence 2026']):
        degree='not_applicable'; dap='none'; funcs='coordinate'; agent='none'; note='Promotion or strategy instrument rather than a loss-of-control control; coded not applicable for the pilot.'
    if any(k in text for k in ['market surveillance','implementation act','implementing law','supervision of artificial','ai act implementation','implementation of regulation','single point of contact','notifying authority','competent authorities','ai office established','supervision agency','governance, market surveillance']):
        degree='multiple'; dap='deployment_context;permissions'; funcs='prevent;detect;respond;coordinate'; note='AI Act implementation or supervision infrastructure spanning ordinary harms and higher-risk deployment control; Bounded relevance is indirect through enforcement capacity.'
    if any(k in text for k in ['sandbox','real-world testing']):
        degree='deviation'; dap='deployment_context;permissions'; funcs='prevent;verify'; note='Supervised testing environment controlling deployment context and permissions before wider release.'
    if any(k in text for k in ['transparency','marking of ai-generated','labelling','deepfake','digital imitations','deceptive ai-generated']):
        degree='deviation'; dap='deployment_context;affordances'; funcs='prevent;detect'; note='Transparency or synthetic-media control aimed at deception and ordinary-scale harm.'
    if any(k in text for k in ['data protection','personal data','fundamental rights impact']):
        degree='deviation'; dap='deployment_context;permissions'; funcs='prevent;detect'; note='Rights, data or impact-assessment control over deployment and authorised processing.'
    if any(k in text for k in ['prohibited ai practices','banned practices','police use']):
        degree='multiple'; dap='deployment_context;affordances;permissions'; funcs='prevent;respond'; note='Prohibition or police-use control spanning ordinary rights harms and higher-consequence state deployment.'
    if r['id'] in {'EU-P-02','EU-P-03','EU-P-04','EU-P-07','EU-P-12'}:
        degree='bounded'; dap='deployment_context;affordances;permissions'; funcs='prevent;detect;respond;verify;coordinate'; agent='agentic'; conf='medium'
        note='Systemic-risk, general-purpose AI, frontier-model or EU-level enforcement instrument plausibly relevant to Bounded loss of control; no explicit Strict extinction provision coded.'
    if r['id']=='EU-P-04': compute='reporting'
    out.append({'record_id':r['id'],'jurisdiction':r['jurisdiction'],'loc_degree':degree,'loc_basis':'inferred','dap_elements':dap,'preparedness_functions':funcs,'agent_relevance':agent,'compute_relevance':compute,'tagging_confidence':conf,'tagging_notes':note,'tagged_by':'Muse pilot','tagged_on':'2026-12-29','reviewed_by':''})
fields=list(out[0])
with open(ROOT/'data/loc_dap_tags.csv','w',newline='',encoding='utf-8') as f:
    w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(out)
print('tagged',len(out));print(collections.Counter(x['loc_degree'] for x in out));print(collections.Counter(x['dap_elements'] for x in out))
