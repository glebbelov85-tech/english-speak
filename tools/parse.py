import json,sys,re,glob,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROT=['R','P','R','M','R','T']
def parse():
    units=[];day=None;unit=None;n=0
    for fn in sorted(glob.glob(ROOT+'/content/u*.txt')):
        for ln,line in enumerate(open(fn,encoding='utf-8'),1):
            line=line.rstrip('\n')
            if not line.strip():continue
            try:
                if line.startswith('# '):
                    a=[x.strip() for x in line[2:].split('|')]
                    unit={'id':a[0],'title':a[1],'sub':a[2],'days':[]};units.append(unit);continue
                if line.startswith('## '):
                    a=[x.strip() for x in line[3:].split('|')]
                    day={'n':int(a[0][1:]),'en':a[1],'ru':a[2],'items':[],'sents':[],'gaps':[],'dialog':[],'facts':[],'tip':None,'write':None,'test':False}
                    unit['days'].append(day);continue
                if line.strip()=='test':day['test']=True;continue
                k,rest=line[0],line[2:]
                if k=='d':
                    parts=rest.split('||');a=[x.strip() for x in parts[0].split('|')]
                    o={'who':a[0],'en':a[1],'ru':a[2]}
                    if a[0]=='?':o['who']='N';o['wrong']=[x.strip() for x in parts[1:]];assert len(o['wrong'])==2,line
                    o['v']=o['who'];day['dialog'].append(o);continue
                a=[x.strip() for x in rest.split('|')]
                if k=='w':
                    assert len(a)==4,line
                    day['items'].append({'id':'w:'+a[0].lower(),'k':'w','en':a[0],'ru':a[1],'pr':a[2],'em':a[3],'v':'R'})
                elif k in 'psPS':
                    # P и S - как p и s, но не сдвигают очередь голосов: так новые фразы не меняют озвучку старых
                    assert len(a)==3,line
                    if k in 'ps':n+=1
                    k=k.lower()
                    o={'id':k+':'+a[0].lower(),'k':k,'en':a[0],'ru':a[1],'pr':a[2],'v':ROT[n%len(ROT)]}
                    (day['items'] if k=='p' else day['sents']).append(o)
                elif k=='g':
                    assert len(a)==4 and '___' in a[0],line
                    day['gaps'].append({'q':a[0],'a':a[1],'x':[x.strip() for x in a[2].split(',')],'ru':a[3]})
                elif k=='t':
                    assert len(a)==3,line
                    day['tip']={'title':a[0],'text':a[1],'ex':[[y.strip() for y in x.split('=',1)] for x in a[2].split(';')]}
                elif k=='f':day['facts'].append(rest.strip())
                elif k=='x':
                    assert len(a)==2,line
                    day['write']={'task':a[0],'sample':a[1]}
                else:raise ValueError('kind')
            except Exception as e:
                sys.exit(f'{fn}:{ln}: {e!r}: {line}')
    stories(units)
    global SCENES
    SCENES=scenes()
    return units
SCENES=[]
def scenes():
    """content/scenes.txt: сценки-диалоги с готовыми ответами (вместо разговора с ИИ)"""
    fn=ROOT+'/content/scenes.txt'
    out=[];sc=None;turn=None
    if not os.path.exists(fn):return out
    for ln,line in enumerate(open(fn,encoding='utf-8'),1):
        line=line.rstrip('\n')
        if not line.strip() or line.startswith('# '):continue
        try:
            if line.startswith('## '):
                a=[x.strip() for x in line[3:].split('|')];assert len(a)==5 and a[1] in 'RPMT',line
                sc={'id':a[0],'v':a[1],'t':a[2],'s':a[3],'day':int(a[4]),'turns':[]};out.append(sc);continue
            k,rest=line[0],line[2:]
            if k=='n':
                a=[x.strip() for x in rest.split('|')];assert len(a)==2,line
                turn={'en':a[0],'ru':a[1],'opts':[]};sc['turns'].append(turn)
            elif k=='+':
                main,_,re_=rest.partition('>>');a=[x.strip() for x in main.split('|')];assert len(a)==2,line
                o={'ok':1,'en':a[0],'ru':a[1]}
                if re_:
                    r=[x.strip() for x in re_.split('|')];assert len(r)==2,line;o['re']={'en':r[0],'ru':r[1]}
                turn['opts'].append(o)
            elif k=='-':
                a=[x.strip() for x in rest.split('|')];assert len(a)==3,line
                turn['opts'].append({'ok':0,'en':a[0],'ru':a[1],'why':a[2]})
            else:raise ValueError('kind')
        except Exception as e:
            sys.exit(f'{fn}:{ln}: {e!r}: {line}')
    for sc in out:
        for t in sc['turns']:assert len(t['opts'])==3 and any(o['ok'] for o in t['opts']),(sc['id'],t['en'])
    return out
SPLIT=re.compile(r'(?<=[.!?])\s+')
def stories(units):
    """content/stories.txt: история дня (r), вопросы (q), задание "Мой рассказ" (m)"""
    fn=ROOT+'/content/stories.txt'
    if not os.path.exists(fn):return
    days={d['n']:d for u in units for d in u['days']};day=None
    for ln,line in enumerate(open(fn,encoding='utf-8'),1):
        line=line.rstrip('\n')
        if not line.strip() or line.startswith('# '):continue
        try:
            if line.startswith('## '):
                day=days[int(line[3:].strip()[1:])];day['story']=[];day['qs']=[];continue
            k,rest=line[0],line[2:];a=[x.strip() for x in rest.split('|')]
            if k=='r':
                assert len(a)==3 and a[0] in 'RPMT',line
                day['story'].append({'who':a[0],'v':a[0],'en':a[1],'ru':a[2]})
            elif k=='q':
                assert len(a)==3,line
                x=[y.strip() for y in a[2].split(';')];assert len(x)==2,line
                day['qs'].append({'q':a[0],'a':a[1],'x':x})
            elif k=='m':
                assert len(a)==2,line
                day['tell']={'task':a[0],'en':a[1],'lines':[x.strip() for x in SPLIT.split(a[1]) if x.strip()]}
            else:raise ValueError('kind')
        except Exception as e:
            sys.exit(f'{fn}:{ln}: {e!r}: {line}')
def audio_list(units):
    """(voice,text) pairs needed"""
    out=[];seen=set();byText={}
    def add(v,t):
        if (v,t) not in seen:seen.add((v,t));out.append((v,t))
        byText.setdefault(t,v)
    for u in units:
        for d in u['days']:
            for it in d['items']+d['sents']:add(it['v'],it['en'])
            for l in d['dialog']:add(l['v'],l['en'])
            for g in d['gaps']:
                full=re.sub(r'\s*\(.*?\)','',g['q'].replace('___',g['a']))
                g['full']=full;g['v']=byText.get(full) or 'R';add(g['v'],full)
            for l in d.get('story',[]):add(l['v'],l['en'])
            if d.get('tell'):
                for x in d['tell']['lines']:add('N',x)
            if d['tip']:
                for e in d['tip']['ex']:
                    if re.match(r"^[A-Za-z]",e[0]):
                        v=byText.get(e[0]) or 'T';add(v,e[0]);e.append(v)
    for sc in SCENES:
        for t in sc['turns']:
            add(sc['v'],t['en'])
            for o in t['opts']:
                if o['ok']:add('N',o['en'])
                if o.get('re'):add(sc['v'],o['re']['en'])
    return out
if __name__=='__main__':
    U=parse();A=audio_list(U)
    ids=[it['id'] for u in U for d in u['days'] for it in d['items']+d['sents']]
    dup={i for i in ids if ids.count(i)>1}
    print('scenes',len(SCENES),'units',len(U),'days',sum(len(u['days']) for u in U),'items',len(ids),'audio',len(A),'dup',dup)
    for u in U:
        for d in u['days']:
            if not d['test']:
                assert d.get('story') and len(d['qs'])==3 and d.get('tell'),('story',d['n'])
                assert len(d['facts'])==3 and d['tip'] and d['write'] and len(d['dialog'])>=6 and len(d['gaps'])>=3,d['n']
    json.dump(U,open(ROOT+'/cache/course.json','w'),ensure_ascii=False)
    json.dump(A,open(ROOT+'/cache/audio_list.json','w'),ensure_ascii=False)
