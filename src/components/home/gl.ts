// The few WebGL pieces the room and the loader's logo share

export type Mat = Float32Array // 4x4, column by column
export type Vec = [number, number, number]

export function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const p = gl.createProgram()
  for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(kind)!
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${code}`)
    gl.compileShader(s)
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'shader')
  const at = new Map<string, WebGLUniformLocation | null>()
  const u = (name: string) => {
    if (!at.has(name)) at.set(name, gl.getUniformLocation(p, name))
    return at.get(name)!
  }
  return { p, u }
}

export function times(a: Mat, b: Mat): Mat {
  const m = new Float32Array(16)
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 4; k++) m[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
    }
  }
  return m
}

/** tx, ty: half the view's width and height, one unit in front of the eye */
export function lens(tx: number, ty: number, near: number, far: number): Mat {
  const d = near - far
  return new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, (near + far) / d, -1, 0, 0, (2 * near * far) / d, 0])
}

/** An eye at `at`, y up. yaw 0 looks along -z and turns left, in radians like the pitch */
export function eye(at: Vec, yaw: number, pitch: number): Mat {
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)]
  const right = [cy, 0, -sy]
  const up = [sy * sp, cp, cy * sp]
  const back = [sy * cp, -sp, cy * cp]
  const along = (v: number[]) => -(v[0] * at[0] + v[1] * at[1] + v[2] * at[2])
  return new Float32Array([
    right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0,
    along(right), along(up), along(back), 1,
  ])
}
