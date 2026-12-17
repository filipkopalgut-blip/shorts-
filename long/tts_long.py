import sys, json, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import os
M=os.environ.get('MODELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'))+'/'
k=Kokoro(M+'kokoro.onnx', M+'voices.bin')
voice=sys.argv[1]; speed=float(sys.argv[2])
# blend voices: e.g. "am_liam:0.65+am_fenrir:0.35"
if '+' in voice or ':' in voice:
    parts=[p.split(':') for p in voice.split('+')]
    voice=sum(k.get_voice_style(n)*float(w) for n,w in parts)
lines=[l.strip() for l in open('script.txt') if l.strip()]
# speak "1854" as words
say=lambda s: s.replace('1854','eighteen fifty-four')
out=[]; words=[]; t=0.0; sr=24000
GAP=0.16
for li,l in enumerate(lines):
    # split into sentences to allow small pauses
    sents=re.findall(r'[^.!?]+[.!?]"?', l)
    for s in sents:
        s=s.strip()
        a,sr=k.create(say(s), voice=voice, speed=speed, lang='en-us')
        a=np.asarray(a,dtype=np.float32)
        # trim silence
        env=np.abs(a)>0.01
        idx=np.where(env)[0]
        a=a[max(0,idx[0]-240):idx[-1]+480]
        dur=len(a)/sr
        ws=s.split()
        # weight words by spoken length estimate
        def wlen(w):
            c=re.sub(r'[^A-Za-z0-9]','',w)
            n=len(c)+ (8 if c=='1854' else 0)
            p=4 if re.search(r'[,.;:!?]"?$',w) else 0
            return n+2.5+p
        wts=np.array([wlen(w) for w in ws]); 
        lead=0.03*dur
        cum=np.concatenate([[0],np.cumsum(wts)])/wts.sum()
        for i,w in enumerate(ws):
            st=t+lead+cum[i]*(dur-lead*2)
            # end excludes trailing punctuation pause
            en=t+lead+(cum[i+1]*(dur-lead*2))
            words.append(dict(w=w,s=round(st,3),e=round(en,3),line=li))
        out.append(a); t+=dur
        out.append(np.zeros(int(GAP*sr),dtype=np.float32)); t+=GAP
    out.append(np.zeros(int(0.55*sr),dtype=np.float32)); t+=0.55
audio=np.concatenate(out)
words[0]['s']=0.0
sf.write('vo.wav',audio,sr)
# optional "energy" pass: a touch brighter, slightly higher, tighter dynamics (timing unchanged)
if len(sys.argv)>3 and sys.argv[3]=='energy':
    import subprocess
    subprocess.run(['ffmpeg','-v','error','-y','-i','vo.wav','-af',
        'rubberband=pitch=1.045:formant=preserved,equalizer=f=200:t=q:w=1:g=-2,'
        'equalizer=f=2800:t=q:w=1.2:g=3.5,equalizer=f=7000:t=q:w=1:g=1.5,'
        'acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2',
        '-ar',str(sr),'vo_e.wav'],check=True)
    os.replace('vo_e.wav','vo.wav')
json.dump(words,open('words.json','w'),indent=0)
print(sys.argv[1],speed,'dur',round(t,2),'words',len(words),'wps',round(len(words)/t,2))
