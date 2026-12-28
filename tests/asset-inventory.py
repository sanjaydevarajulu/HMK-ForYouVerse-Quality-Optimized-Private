"""Inspect image headers and glTF references locally. No source media is altered."""
from pathlib import Path
from PIL import Image
from xml.etree import ElementTree
import struct,json,io,hashlib
root=Path('build/staging/play')
seen={}
def raster(p):
 with Image.open(p) as im:
  im.load()
  return '%d × %d %s'%(*im.size,im.mode)
print('# Generated game image inventory\n')
print('Includes retained historical assets. A listed image need not be requested at login. Dimensions describe decoded sources.\n')
print('| File | Bytes | Decoded dimensions or model data |\n|---|---:|---|')
for p in sorted(root.rglob('*')):
 if p.suffix not in {'.png','.webp','.svg','.jpg','.glb'}:continue
 b=p.read_bytes()
 if p.suffix=='.glb':
  magic,v,length,n,kind=struct.unpack_from('<4sIII4s',b)
  assert (magic,v,length,kind)==(b'glTF',2,len(b),b'JSON')
  g=json.loads(b[20:20+n])
  info=str(len(g.get('meshes',[])))+' mesh definitions'
  for i in g.get('images',[]):
   if 'bufferView' in i:
    view=g['bufferViews'][i['bufferView']]
    start=28+n+view.get('byteOffset',0)
    info+=', '+raster(io.BytesIO(b[start:start+view['byteLength']]))
   elif i.get('uri'):
    assert (p.parent/i['uri']).is_file()
    info+=', '+i['uri']
 elif p.suffix=='.svg':info='SVG '+str(ElementTree.fromstring(b).attrib.get('viewBox',''))
 else:info=raster(p)
 sha=hashlib.sha256(b).digest()
 if sha in seen:info+=' (same bytes as '+seen[sha]+')'
 seen[sha]=str(p.relative_to(root))
 print('|',p.relative_to(root),'|',len(b),'|',info,'|')
