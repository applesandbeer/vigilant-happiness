# Packs the page, pictures and fonts into one file that opens with a double-click.
import base64, pathlib, re
d = pathlib.Path(__file__).parent; mime = {'.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2'}
html = re.sub(r'(?<=[("])[\w-]+\.(?:jpg|webp|woff2)(?=[)"])', lambda m: f"data:{mime[pathlib.Path(m[0]).suffix]};base64," + base64.b64encode((d / m[0]).read_bytes()).decode(), (d / 'index.html').read_text())
(d / 'joystick-test-single-file.html').write_text(html); print(len(html) // 1024, 'KB')
