"use client";

import { useEffect, useRef } from "react";

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D photo,depth;uniform vec2 look;
void main(){float d=texture2D(depth,v).r;vec2 q=v;for(int i=0;i<4;i++){d=texture2D(depth,q).r;q=v-look*(d-.45);}
gl_FragColor=vec4(texture2D(photo,q).rgb,1.);}`;

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});

/** Nahian's photo with a little depth: it turns slightly toward the pointer. The plain image shows until then. */
export default function Portrait() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = canvas.current!;
    const gl = c.getContext("webgl", { alpha: false });
    if (!gl) return;
    let frame = 0;
    let dead = false;
    let goal: [number, number] | null = null;
    const move = (e: PointerEvent) => { goal = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; };
    const leave = () => { goal = null; };

    Promise.all([load("/hero/nahian.webp"), load("/hero/depth.webp")]).then(([photo, depth]) => {
      if (dead) return;
      c.width = photo.naturalWidth;
      c.height = photo.naturalHeight;
      const program = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(program, s);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(program, 0, "p");
      gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
      [photo, depth].forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      });
      gl.uniform1i(gl.getUniformLocation(program, "photo"), 0);
      gl.uniform1i(gl.getUniformLocation(program, "depth"), 1);
      const look = gl.getUniformLocation(program, "look");
      const at = [0, 0];
      const loop = (now: number) => {
        const t = now / 1000;
        const to = goal ?? [Math.sin(t * 0.55), Math.sin(t * 0.37) * 0.6];
        at[0] += (to[0] - at[0]) * 0.045;
        at[1] += (to[1] - at[1]) * 0.045;
        gl.viewport(0, 0, c.width, c.height);
        gl.uniform2f(look, at[0] * 0.03, at[1] * 0.018);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        c.dataset.on = "";
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }).catch(() => {});

    addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="land__portrait">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/hero/nahian.webp" alt="Nahian Sajid" width={992} height={1056} fetchPriority="high" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
