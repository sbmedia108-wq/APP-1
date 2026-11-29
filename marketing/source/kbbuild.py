import markdown
kb=open('/home/user/APP-1/marketing/knowledge/site-queue-knowledge-base.md').read()
body=markdown.markdown(kb,extensions=['tables','fenced_code','md_in_html'])
css="""@page{size:A4}body{font-family:Barlow,Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#1F1F1F}
h1{font-family:'Barlow Condensed';font-weight:800;font-size:28pt;margin:0 0 6pt}h2{font-family:'Barlow Condensed';font-weight:800;font-size:18pt;margin:16pt 0 6pt;page-break-after:avoid}
h3{font-size:12.5pt;margin:12pt 0 4pt;page-break-after:avoid}h4{font-size:11pt;margin:10pt 0 3pt}table{border-collapse:collapse;width:100%;font-size:8.8pt;margin:4pt 0 8pt}
th{text-align:left;border-bottom:1.5px solid #1F1F1F;padding:3pt 4pt}td{border-bottom:1px solid #E1E3DC;padding:3pt 4pt;vertical-align:top}tr{page-break-inside:avoid}
blockquote{margin:4pt 0 6pt;padding:4pt 10pt;background:#F1F2EE;border-radius:4pt}blockquote p{margin:3pt 0}hr{border:0;border-top:1px solid #D3D6CE;margin:14pt 0}
code{font-size:9pt;background:#ECEDE8;padding:0 3pt;border-radius:3pt}pre{white-space:pre-wrap;font-size:9pt;background:#F4F5F1;padding:8pt;border-radius:4pt;line-height:1.35;font-family:Barlow,Arial,sans-serif}pre code{background:none;padding:0;font-size:9pt;font-family:Barlow,Arial,sans-serif}
.gal{page-break-inside:avoid;text-align:center;margin:10pt 0 14pt}.gal img{border-radius:6pt;box-shadow:0 1px 6px rgba(0,0,0,.15)}.cap{font-size:9pt;color:#545A52;margin-top:4pt}"""
open('/tmp/claude-0/-home-user-APP-1/60ebac03-fad6-5156-a5c9-2f31bd489645/scratchpad/kb.html','w').write(f"<!doctype html><html><head><meta charset='utf-8'><style>FONTS{css}</style></head><body>{body}</body></html>")
