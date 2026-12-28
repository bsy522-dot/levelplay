import json,sys
sys.stdout.reconfigure(encoding='utf-8')
def show(name, idx):
    ko=json.load(open(f'ko/{name}.json',encoding='utf-8')); en=json.load(open(f'en/{name}.json',encoding='utf-8'))
    for i in idx:
        k,e=ko[i],en[i]
        print('=====',k['id'],'c=',e.get('c'))
        if 'q' in k:
            print('KO q:',k['q']); print('EN q:',e['q'])
            if e.get('help'): print('  help:',e['help'],'| KO:',k.get('help'))
            for a,b in zip(k['a'],e['a']): print('   -',b,' | ',a)
            print('  why:',e['why'],'| KO:',k['why'])
            print('  wrong:',e['wrong'])
            print('  need:',e.get('need')); print('  steps:',e.get('steps')); print('  voc:',e.get('voc'))
            print('  viz:',json.dumps(e.get('viz'),ensure_ascii=False)[:400])
        else: print(json.dumps(e,ensure_ascii=False)[:3000])
for a in sys.argv[1:]:
    n,ix=a.split(':'); show(n,[int(x) for x in ix.split(',')])
