import { eye, lens, program, times, type Mat, type Vec } from './gl'
import room from './room.json'

// The studio, drawn live. blender/bake.py paints light and shadow into the pictures and
// blender/room_pack.py packs the mesh, so each new view costs the visitor's device very little.

export type Quad = [number, number][] // screen corners TL TR BR BL, in CSS pixels

type Part = {
  name: string
  picture: string // file name, without size
  indexed: [number, number] // first index, count
  vertices: [number, number] // first vertex, count
  min: Vec
  size: Vec
}
type Info = { bytes: number; parts: Part[]; weights: Record<string, number>; files: Record<string, [string, string]> }

const DIR = '/room'
const SCREEN = { w: 0.62, h: 0.36, y: 1.1, z: -0.46 }

// The camera move, same keys as blender/room.py: p, x, y, z (towards the street), yaw, pitch in degrees
const keys = (tall: boolean, stop: number) => [
  [0, tall ? 0 : -1.7, tall ? 2.5 : 1.75, tall ? 5.4 : 6.4, 0, 0],
  [0.2, tall ? 0 : -0.15, 1.75, 2.6, 0, -1],
  [0.32, 0, 1.8, 0.1, 0, -5],
  [0.41, 0.45, 1.75, -1.3, 45, -8],
  [0.5, 1.15, 1.6, -2.2, 115, -8],
  [0.61, 0.85, 1.4, -3.0, 158, -5],
  [0.73, 0, 1.2, -2.75, 180, -1.5],
  [0.82, 0, SCREEN.y, -2.2, 180, 0],
  [1, 0, SCREEN.y, SCREEN.z - stop, 180, 0],
]

/** A smooth curve through the keys that never overshoots them */
function sample(K: number[][], c: number, p: number) {
  const n = K.length
  let i = 0
  while (i < n - 2 && p > K[i + 1][0]) i++
  const slope = (k: number) => (K[k + 1][c] - K[k][c]) / (K[k + 1][0] - K[k][0])
  const tangent = (k: number) => {
    if (k === 0) return 0
    if (k === n - 1) return slope(n - 2)
    const a = slope(k - 1)
    const b = slope(k)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const h = K[i + 1][0] - K[i][0]
  const t = Math.min(1, Math.max(0, (p - K[i][0]) / h))
  const t2 = t * t
  const t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * tangent(i) + (3 * t2 - 2 * t3) * K[i + 1][c] + (t3 - t2) * h * tangent(i + 1)
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Decoded off the main thread where the browser can, as a plain image where it can't */
async function picture(blob: Blob) {
  try {
    return await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  } catch {
    const image = new Image()
    image.src = URL.createObjectURL(blob)
    await image.decode()
    URL.revokeObjectURL(image.src)
    return image
  }
}

/** Undoes blender/squeeze.py. Gives 16 bytes a vertex (place 3x16, spare 16, uv 2x16, light 4x8), and 32-bit indices */
function unpack(d: Uint8Array, count: number) {
  const points = new Uint8Array(count * 16)
  const wide = new Uint16Array(points.buffer)
  ;[0, 1, 2, 4, 5].forEach((to, k) => {
    for (let i = 0, a = k * count, b = a + 5 * count, v = 0; i < count; i++) {
      const z = d[a + i] | (d[b + i] << 8)
      v += (z >> 1) ^ -(z & 1)
      wide[i * 8 + to] = v
    }
  })
  for (let k = 0; k < 3; k++) {
    for (let i = 0, a = (10 + k) * count, v = 0; i < count; i++) points[i * 16 + 12 + k] = v += d[a + i]
  }
  for (let i = 0; i < count; i++) points[i * 16 + 15] = 255
  const from = 13 * count
  const n = (d.length - from) / 3
  const corners = new Uint32Array(n)
  for (let i = 0, v = 0; i < n; i++) {
    const z = d[from + i] | (d[from + n + i] << 8) | (d[from + 2 * n + i] << 16)
    corners[i] = v += (z >> 1) ^ -(z & 1)
  }
  return { points, corners }
}

export class Room {
  loaded = 0 // 0 to 1
  ready = false
  private gl: WebGL2RenderingContext
  private canvas: HTMLCanvasElement
  private stop = new AbortController()
  private info?: Info
  private art = new Map<string, WebGLTexture>()
  private shader: ReturnType<typeof program>
  private vao = new Map<string, WebGLVertexArrayObject>()
  private w = 1
  private h = 1

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
    if (!gl) throw new Error('no WebGL')
    this.gl = gl
    this.canvas = canvas
    this.shader = program(gl, `
      layout(location=0) in vec3 at; layout(location=1) in vec2 uv; layout(location=2) in vec4 tint;
      uniform mat4 view; uniform vec3 low, span; uniform vec4 pull; // scale and shift along x
      out vec2 st; out vec3 light;
      void main() {
        vec3 q = low + at * span;
        q.x = q.x * pull.x + pull.y;
        st = uv; light = tint.rgb;
        gl_Position = view * vec4(q, 1);
      }`, `
      in vec2 st; in vec3 light; uniform sampler2D art; uniform float open, cut; out vec4 c;
      void main() {
        vec4 t = texture(art, st);
        if (cut > 0.) { // leaves and the wall: crisp edges that the multisampling can soften
          t.a = clamp((t.a - .5) / max(fwidth(t.a), .001) + .5, 0., 1.);
          if (t.a < .02) discard;
        }
        vec3 k = t.rgb * light;
        k = k * open / (1. + k * (open - 1.)); // the eye adjusting between street and room
        c = vec4(k, cut > 0. ? t.a : 1.);
      }`)
  }

  async open(small: boolean) {
    const { signal } = this.stop
    const info = room as unknown as Info
    const which = small ? 1 : 0
    const files = Object.values(info.files).map((f) => f[which])
    const total = [...files, 'mesh.bin'].reduce((n, f) => n + info.weights[f], 0)
    let got = 0
    const load = async (name: string, type = '', tries = 3): Promise<Blob> => {
      let part = 0
      try {
        const reply = await fetch(`${DIR}/${name}`, { signal })
        if (!reply.ok) throw new Error(name)
        const reader = reply.body!.getReader()
        const bits: BlobPart[] = []
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          bits.push(value)
          part += value.length
          got += value.length
          this.loaded = Math.min(0.99, got / total)
        }
        return new Blob(bits, { type })
      } catch (e) {
        // Phone connections drop halfway through a file: wait a moment and ask again
        if (signal.aborted || tries <= 1) throw e
        got -= part
        await new Promise((next) => setTimeout(next, 400))
        return load(name, type, tries - 1)
      }
    }
    const mesh = load('mesh.bin').then((b) => b.arrayBuffer())
    // One at a time onto the graphics card, so the logo keeps turning smoothly meanwhile
    let line = Promise.resolve()
    const pictures = Object.entries(info.files).map(async ([name, f]) => {
      const bitmap = await picture(await load(f[which], 'image/webp'))
      await (line = line.then(() => new Promise((next) => requestAnimationFrame(() => {
        if (!signal.aborted) this.art.set(name, this.texture(bitmap))
        if ('close' in bitmap) bitmap.close()
        next()
      }))))
    })
    const [data] = await Promise.all([mesh, ...pictures])
    if (signal.aborted) return
    this.build(info, data)
    this.info = info
    // Look everywhere once behind the logo: the first use of a picture is slow, and would show as a hitch
    for (const p of [0.1, 0.34, 0.45, 0.6, 0.8]) {
      this.draw(p)
      await new Promise(requestAnimationFrame)
      if (signal.aborted) return
    }
    this.loaded = 1
    this.ready = true
  }

  private texture(image: ImageBitmap | HTMLImageElement) {
    const { gl } = this
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    return t
  }

  private build(info: Info, data: ArrayBuffer) {
    const { gl } = this
    const count = info.parts.reduce((n, p) => Math.max(n, p.vertices[0] + p.vertices[1]), 0)
    const { points: vertices, corners: indices } = unpack(new Uint8Array(data), count)
    const points = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, points)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    const corners = gl.createBuffer()
    for (const part of info.parts) {
      const vao = gl.createVertexArray()
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, points)
      const from = part.vertices[0] * 16
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 16, from)
      gl.enableVertexAttribArray(1)
      gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 16, from + 8)
      gl.enableVertexAttribArray(2)
      gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, from + 12)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, corners)
      this.vao.set(part.name, vao)
    }
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    const white = gl.createTexture() // the iMac's screen, round the page
    gl.bindTexture(gl.TEXTURE_2D, white)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4).fill(255))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    this.art.set('screen', white)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    gl.clearColor(0.05, 0.05, 0.05, 1)
  }

  resize() {
    const { canvas } = this
    const dpr = Math.min(window.devicePixelRatio, 2)
    this.w = canvas.clientWidth
    this.h = canvas.clientHeight
    const w = Math.round(this.w * dpr)
    const h = Math.round(this.h * dpr)
    if (canvas.width === w && canvas.height === h) return false
    canvas.width = w
    canvas.height = h
    return true
  }

  /** Where the camera is at p, and what it sees */
  private look(p: number) {
    const aspect = this.w / this.h
    const tall = aspect < 0.8
    // Beyond the usual screen shapes, crop rather than show more
    let ty = Math.tan(((tall ? 58 : 45) * Math.PI) / 360)
    ty *= Math.min(1, (tall ? 9 / 15 : 16 / 9) / aspect)
    const tx = ty * aspect
    const stop = Math.min(SCREEN.h / (2 * ty), SCREEN.w / (2 * tx)) * 0.9
    const K = keys(tall, stop)
    const [x, y, z, yaw, pitch] = [1, 2, 3, 4, 5].map((c) => sample(K, c, p))
    return { at: [x, y, z] as Vec, view: times(lens(tx, ty, 0.02, 60), eye([x, y, z], (yaw * Math.PI) / 180, (pitch * Math.PI) / 180)) }
  }

  /** The iMac's corners on the page, once the camera is round the front of it */
  quad(p: number): Quad | null {
    const { at, view } = this.look(p)
    if (at[2] > SCREEN.z - 0.01) return null
    const q: Quad = []
    for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const [X, Y, Z] = [(sx * SCREEN.w) / 2, SCREEN.y + (sy * SCREEN.h) / 2, SCREEN.z]
      const to = (r: number) => view[r] * X + view[4 + r] * Y + view[8 + r] * Z + view[12 + r]
      const w = to(3)
      if (w < 0.01) return null
      q.push([(to(0) / w / 2 + 0.5) * this.w, (0.5 - to(1) / w / 2) * this.h])
    }
    return q
  }

  draw(p: number) {
    const { gl, info, canvas } = this
    if (!info || gl.isContextLost()) return
    const { p: shader, u } = this.shader
    const view: Mat = this.look(p).view
    const indoors = 1.45 * smooth(0.2, 0.4, p)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(shader)
    gl.uniformMatrix4fv(u('view'), false, view)
    const shut = 1 - (0.25 + 0.75 * smooth(0.08, 0.27, p)) * 0.68 // the curtains, 1 fully drawn
    for (const part of info.parts) {
      const art = this.art.get(part.picture)
      if (!art) continue
      const { name } = part
      const wall = name === 'facade' || name.startsWith('curtainout')
      if (name === 'street' && p < 0.36) continue
      if (name === 'facade' && p > 0.36) continue
      if (name === 'screen' && p < 0.42) continue // its back is the computer's
      gl.uniform1f(u('open'), 2 ** ((wall ? indoors : indoors - 1.45) * 0.9))
      gl.uniform1f(u('cut'), name === 'facade' || name.startsWith('leaf') ? 1 : 0)
      const hung = name.startsWith('curtain') ? (name.endsWith('L') ? -0.97 : 0.97) : 0
      gl.uniform4f(u('pull'), hung ? shut : 1, hung, 0, 0)
      if (hung) {
        gl.enable(gl.CULL_FACE)
        gl.cullFace(name.startsWith('curtainout') ? gl.BACK : gl.FRONT)
      } else gl.disable(gl.CULL_FACE)
      gl.uniform3fv(u('low'), part.min)
      gl.uniform3fv(u('span'), part.size)
      gl.bindTexture(gl.TEXTURE_2D, art)
      gl.bindVertexArray(this.vao.get(name)!)
      gl.drawElements(gl.TRIANGLES, part.indexed[1], gl.UNSIGNED_INT, part.indexed[0] * 4)
    }
  }

  close() {
    this.stop.abort()
    this.art.forEach((t) => this.gl.deleteTexture(t))
    this.art.clear()
    this.ready = false
  }
}
