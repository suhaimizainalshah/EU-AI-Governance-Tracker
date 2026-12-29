#!/usr/bin/env python3
import csv,pathlib,sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
inst={r['id'] for r in csv.DictReader(open(ROOT/'data/instruments.csv',encoding='utf-8'))}
tags=list(csv.DictReader(open(ROOT/'data/loc_dap_tags.csv',encoding='utf-8')))
errors=[]
if {r['record_id'] for r in tags} != inst: errors.append('tag IDs do not match instrument IDs')
if len(tags)!=len(inst): errors.append('tag count does not match instrument count')
for r in tags:
    if r['loc_degree'] not in {'deviation','bounded','strict','multiple','not_applicable','unclear'}: errors.append(r['record_id']+' bad loc_degree')
    if r['loc_degree']=='strict' and r['loc_basis']!='explicit': errors.append(r['record_id']+' strict requires explicit basis')
    for x in r['dap_elements'].split(';'):
        if x not in {'deployment_context','affordances','permissions','none'}: errors.append(r['record_id']+' bad dap '+x)
    if not r['tagging_notes']: errors.append(r['record_id']+' missing note')
print('\n'.join(errors) if errors else f'LoC/DAP pilot OK: {len(tags)} tags')
sys.exit(1 if errors else 0)
