import json,os,hashlib,subprocess,sys,soundfile as sf
from kokoro_onnx import Kokoro
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES=json.load(open(ROOT+'/tools/voices.json'))
k=Kokoro('/home/claude/tts/kokoro-v1.0.onnx','/home/claude/tts/voices-v1.0.bin')
A=json.load(open(ROOT+'/cache/audio_list.json'))
os.makedirs(ROOT+'/cache/mp3',exist_ok=True)
def path(v,t,tag):
    vc=VOICES[v]
    return ROOT+'/cache/mp3/'+hashlib.sha1(f"{vc['voice']}|{tag}|{t}".encode()).hexdigest()[:20]+'.mp3'
if __name__=='__main__':
    n=0
    for v,t in A:
        vc=VOICES[v]
        for tag,sp in (('n',vc.get('speed',1.0)),('s',0.72)):
            o=path(v,t,tag)
            if os.path.exists(o):continue
            s,sr=k.create(t,voice=vc['voice'],speed=sp,lang=vc.get('lang','en-us'))
            sf.write('/tmp/_k.wav',s,sr)
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_k.wav','-af','silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12','-ac','1','-ar','24000','-b:a','40k',o],check=True)
            n+=1
            if n%50==0:print(n,flush=True)
    print('done',n,flush=True)
