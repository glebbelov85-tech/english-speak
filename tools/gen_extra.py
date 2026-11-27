import json,os,subprocess,base64,soundfile as sf,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,ROOT+'/tools')
import parse
U=parse.parse();A=parse.audio_list(U)
for t in json.load(open(ROOT+'/content/toons.json')):
    for w in t['words']:
        if ['R',w[0]] not in A and ('R',w[0]) not in A:A.append(('R',w[0]))
json.dump(A,open(ROOT+'/cache/audio_list.json','w'),ensure_ascii=False)
json.dump(U,open(ROOT+'/cache/course.json','w'),ensure_ascii=False)
if '--samples' in sys.argv:
    from kokoro_onnx import Kokoro
    k=Kokoro('/home/claude/tts/kokoro-v1.0.onnx','/home/claude/tts/voices-v1.0.bin')
    T="Hi! I'm your English friend. Let's learn together. It's going to be fun!"
    L=[('af_heart','Хлоя','Американка. Этим голосом курс озвучен сейчас','en-us'),('af_bella','Белла','Американка, живая и энергичная','en-us'),('af_nicole','Николь','Американка, тихая и мягкая','en-us'),('af_aoede','Аэда','Американка, спокойная','en-us'),('bf_emma','Эмма','Британка','en-gb'),('am_michael','Майкл','Американец, мужской голос','en-us')]
    out=[]
    for v,n,s,lang in L:
        a,sr=k.create(T,voice=v,speed=1.0,lang=lang);sf.write('/tmp/_v.wav',a,sr)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_v.wav','-ac','1','-ar','24000','-b:a','48k','/tmp/_v.mp3'],check=True)
        out.append({'id':v,'name':n,'sub':s,'a':base64.b64encode(open('/tmp/_v.mp3','rb').read()).decode()})
    json.dump(out,open(ROOT+'/cache/vsamples.json','w'),ensure_ascii=False)
