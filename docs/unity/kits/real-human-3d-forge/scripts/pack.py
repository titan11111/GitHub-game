import os
PROJ=os.environ.get('HUMAN_PROJ',os.getcwd()).rstrip('/')+'/'
import json,gzip,struct,numpy as np
A=os.environ.get('HUMAN_DATA',PROJ+'data/package/assets/')
def load(f):
    b=gzip.decompress(open(A+f,'rb').read()); n=struct.unpack('<I',b[4:8])[0]
    h=json.loads(b[8:8+n]); base=(8+n+3)//4*4
    T={'Uint32Array':'u4','Uint16Array':'u2','Int16Array':'i2','Uint8Array':'u1','Int8Array':'i1','Float32Array':'f4','Int32Array':'i4'}
    ar={}
    for a in h['arrays']: ar[a['name']]=np.frombuffer(b,'<'+T[a['type']],a['length'],base+a['offset'])
    return h['meta'],ar,h['arrays']
