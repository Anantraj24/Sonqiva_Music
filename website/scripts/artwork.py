from math import cos, sin, pi
from pathlib import Path

out = Path(__file__).resolve().parents[1] / "public/assets"
for name, bg, fg, phase in [('afterimage','#1c1938','#c0c1ff',0.4),('slow-light','#272344','#ad9ae4',1.75),('daybreak','#282626','#ded2b2',3.8)]:
    paths = []
    for n in range(38):
        points = []
        for i in range(181):
            t = i*2*pi/180
            radius = 30+4.55*n
            warp = 1 + 0.18*sin(3*t+phase+n*0.05) + 0.11*cos(5*t-n*0.05)
            x = 212 + radius*warp*cos(t) + 11*sin(n*0.11+phase)
            y = 194 + radius*warp*sin(t)*0.85 + 16*cos(n*0.13+phase)
            points.append(f'{x:.1f},{y:.1f}')
        opacity = 0.34 + 0.26*sin(n*0.21+1)**2
        paths.append(f'<polyline points="{" ".join(points)}" opacity="{opacity:.2f}"/>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><path fill="{bg}" d="M0 0h400v400H0z"/><g fill="none" stroke="{fg}" stroke-width=".85">{"".join(paths)}</g><path fill="none" stroke="{fg}" opacity=".3" d="M18 32V18h14m336 0h14v14m0 336v14h-14m-336 0H18v-14"/></svg>'
    (out / f'{name}.svg').write_text(svg)
