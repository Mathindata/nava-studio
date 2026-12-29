"""Extract zone metadata for the fixed, unmodified TimGM6mb SoundFont."""
import struct, pathlib,json
def bank():
 data=pathlib.Path('TimGM6mb.sf2').read_bytes()
 def chunk(name):
  i=data.index(name.encode(),data.index(b'pdta') if name!='smpl' else 0)
  return data[i+8:i+8+struct.unpack_from('<I',data,i+4)[0]]
 ph,inst,sh=[list(struct.iter_unpack('<'+fmt,chunk(tag))) for tag,fmt in [('phdr','20sHHHIII'),('inst','20sH'),('shdr','20sIIIIIBbHH')]]
 def zones(typ,start,end):
  b=list(struct.iter_unpack('<HH',chunk(typ+'bag')))
  g=list(struct.iter_unpack('<Hh',chunk(typ+'gen')))
  return [dict(g[b[j][0]:b[j+1][0]]) for j in range(start,end)]
 out={}
 for j,(_,program,num,bag,*_) in enumerate(ph[:-1]):
  if num or program not in (0,6,12,15,24,32,33,40,41,42,43,48,68,71,70,73,47,60,56,57,69,72,46,58,61,65,66,67,11,19,20,10,25,27,29):continue
  out[program]=[]
  for z in zones('p',bag,ph[j+1][3]):
   if 41 not in z:continue
   k=z[41];common={}
   for a in zones('i',inst[k][1],inst[k+1][1]):
    if 53 not in a:common=a;continue
    a={**common,**a}
    name,start,end,lo,hi,sr,key,tune,_,_=sh[a[53]]
    kr=a.get(43,32512);vel=a.get(44,32512)
    if not (vel%256<=86<=vel//256):continue
    root=a.get(58,key)-(a.get(52,0)+z.get(52,0)+tune)/100-a.get(51,0)-z.get(51,0)
    out[program].append([kr%256,kr//256,start,end-start,lo-start,hi-start,sr,root,a.get(54,0),a.get(48,0),a.get(34,-12000),a.get(38,-3600)])
 return dict(offset=data.index(b'smpl')+8,zones=out)
if __name__=='__main__':
 for k,z in bank()['zones'].items():print(k,len(z),z[:1])
