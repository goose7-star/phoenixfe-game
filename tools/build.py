import re,sys,os
src=sys.argv[1];out=sys.argv[2]
h=open(os.path.join(src,'index.html'),encoding='utf8').read()
h=h.replace('<meta charset="utf-8">\n','')
h=re.sub(r'<meta name="viewport"[^>]*>\n','',h)
def css(m):return '<style>\n'+open(os.path.join(src,m.group(1)),encoding='utf8').read()+'\n</style>'
h=re.sub(r'<link rel="stylesheet" href="([^"h][^"]*)">',css,h)
def js(m):return '<script>\n'+open(os.path.join(src,m.group(1)),encoding='utf8').read().replace('</script','<\\/script')+'\n</script>'
h=re.sub(r'<script src="([^"h][^"]*)"></script>',js,h)
open(out,'w',encoding='utf8').write(h);print(len(h))
