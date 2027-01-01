import { eye, lens, program, times, type Mat } from './gl'
import { HALVES } from './logoShape'

// The loader: the logo as a solid object. Its halves part, revolve round the same upright axis
// in opposite directions, and close into the logo again.

const TURN = 2.4 // seconds
const REST = 0.14 // share of each turn spent as the still logo
const W = 480
const H = 295
const DEEP = 34 // thickness, in the logo's own units
const PART = 78 // how far each half moves away, so they pass without touching
const AWAY = 1500 // distance of the eye

const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

export function spinLogo(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl || gl.isContextLost()) return (_done?: boolean) => {}
  const { p, u } = program(gl, `
    layout(location=0) in vec3 at; layout(location=1) in vec3 normal;
    uniform mat4 view; uniform vec3 move; // sine, cosine, lift
    out vec3 n; out vec2 uv; out float face;
    void main() {
      uv = vec2(at.x / ${W}. + .5, .5 - at.y / ${H}.);
      mat3 r = mat3(move.y, 0, -move.x, 0, 1, 0, move.x, 0, move.y);
      n = r * normal; face = abs(normal.z);
      gl_Position = view * vec4(r * at + vec3(0, move.z, 0), 1);
    }`, `
    in vec3 n; in vec2 uv; in float face; uniform sampler2D art; uniform float whole; out vec4 c;
    void main() {
      vec3 m = normalize(n);
      vec4 t = texture(art, uv);
      // The logo's darker fold is drawn as see-through lime
      vec3 lime = vec3(.541, 1., .141) * (face > .5 && t.a > .01 ? clamp(t.a, .7, 1.) : 1.);
      float light = .46 + .54 * max(0., dot(m, normalize(vec3(-.25, .5, 1.)))) + .1;
      light += .25 * pow(max(0., dot(m, normalize(vec3(-.5, .8, .45)))), 12.);
      c = vec4(lime * mix(min(light, 1.15), 1., whole), 1);
    }`)

  const halves = HALVES.map(({ points, outlines, faces }, k) => {
    const v: number[] = []
    const put = (i: number, z: number, n: number[]) => v.push(points[i * 2] - W / 2, H / 2 - points[i * 2 + 1], z, ...n)
    for (const z of [1, -1]) for (const i of faces) put(i, (z * DEEP) / 2, [0, 0, z])
    let base = 0
    for (const count of outlines) {
      const normal = (i: number) => {
        const a = base + ((i + count - 1) % count)
        const b = base + ((i + 1) % count)
        const dx = points[b * 2] - points[a * 2]
        const dy = points[b * 2 + 1] - points[a * 2 + 1]
        const l = Math.hypot(dx, dy) || 1
        return [dy / l, dx / l, 0]
      }
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count
        for (const [q, z] of [[i, 1], [i, -1], [j, 1], [j, 1], [i, -1], [j, -1]]) put(base + q, (z * DEEP) / 2, normal(q))
      }
      base += count
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
    const art = gl.createTexture()
    const paint = (source?: TexImageSource) => {
      gl.bindTexture(gl.TEXTURE_2D, art)
      if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    paint()
    const image = new Image()
    image.onload = () => paint(image)
    image.src = `/logo-mark-${'ab'[k]}.webp`
    return { vao, art, count: v.length / 6 }
  })

  const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2))
  canvas.width = canvas.height = size
  gl.viewport(0, 0, size, size)
  gl.enable(gl.DEPTH_TEST)
  const begun = performance.now()
  let raf = 0
  const draw = (now: number) => {
    const t = ((now - begun) / 1000 / TURN) % 1
    const s = Math.max(0, (t - REST / 2) / (1 - REST))
    const go = s >= 1 ? 0 : s
    const lift = Math.sin(Math.PI * ease(Math.min(1, Math.min(go, 1 - go) * 3.2) / 2)) // apart early, together late
    const angle = ease(Math.min(1, Math.max(0, (go - 0.1) / 0.8))) * Math.PI * 2
    // Seen from a little above while it turns, straight on when it is whole. The front face keeps the logo's true size
    const pitch = -0.3 * lift
    const back = AWAY + DEEP / 2
    const view: Mat = times(lens(330 / AWAY, 330 / AWAY, 100, 4000), eye([0, -Math.sin(pitch) * back, Math.cos(pitch) * back], 0, pitch))
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(p)
    gl.uniformMatrix4fv(u('view'), false, view)
    gl.uniform1f(u('whole'), 1 - Math.min(1, lift * 3))
    halves.forEach(({ vao, art, count }, k) => {
      const way = k ? -1 : 1
      gl.uniform3f(u('move'), Math.sin(angle * way), Math.cos(angle * way), PART * lift * way)
      gl.bindTexture(gl.TEXTURE_2D, art)
      gl.bindVertexArray(vao)
      gl.drawArrays(gl.TRIANGLES, 0, count)
    })
    raf = requestAnimationFrame(draw)
  }
  raf = requestAnimationFrame(draw)
  /** done: the logo won't be needed again, so hand its graphics memory back */
  return (done = false) => {
    cancelAnimationFrame(raf)
    if (done) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
