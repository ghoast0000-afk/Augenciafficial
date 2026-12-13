import { Matrix4, PerspectiveCamera, Vector3, Euler } from 'three'
import surface from './surface.json'
import type { Painter } from './Environment'

// Project the optical finish onto the facets in the original camera's space.
const side = 1254
const distance = 2350
const viewport = 1.5 * side
const vertex = `#version 300 es
  layout(location = 0) in vec3 position;
  layout(location = 1) in vec2 uv;
  uniform mat4 uMvp;
  uniform float uTravel;
  out vec3 vUv;
  out vec3 vPos;
  void main() {
    float w = ${distance}. - position.z;
    vUv = vec3(uv * w, w);
    vec3 p = position;
    float unfold = smoothstep(.12, .95, uTravel);
    p.z += unfold * (p.z * .5 + sin(uv.x * 6.28) * 165.);
    p.xy *= 1. + .12 * unfold * cos(uv.yx * 6.28);
    vPos = p;
    gl_Position = uMvp * vec4(p, 1.);
  }`

const fragment = `#version 300 es
  precision highp float;
  in vec3 vUv;
  in vec3 vPos;
  uniform sampler2D uAlbedo;
  uniform float uTime;
  uniform float uTravel;
  uniform vec2 uPointer;
  out vec4 outColor;
  void main() {
    vec2 uv = vUv.xy / vUv.z;
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec4 baked = texture(uAlbedo, uv);
    if (baked.a < .005) discard;
    float t = uTime * .56;
    float energy = max(0., baked.b - baked.r);
    float value = dot(baked.rgb, vec3(.24,.52,.24));
    float axis = dot(uv, vec2(.68,.82));
    float edge = 1. - abs(n.z);
    float sweep = axis - .75 - .6 * sin(t * .75) + dot(uPointer, vec2(.18,.12)) + n.y * .12;
    float key = exp(-72. * sweep * sweep);
    float streak = exp(-3100. * sweep * sweep);
    float flow = .5 + .5 * sin(24. * (uv.y + uv.x * .43) + 5. * t + edge * 2.);
    float angle = dot(uv, vec2(.28, .73)) - .5;
    float reflection = sin(12. * angle + uPointer.x * 1.3 + t * .9 + .7 * n.x);
    vec3 cold = vec3(.32,.54,1.);
    vec3 warm = vec3(.59,.22,1.);
    vec3 hue = mix(cold, warm, smoothstep(.35, 1., uv.x + .1 * sin(t)));
    vec3 color = baked.rgb * (.93 + .12 * reflection + .24 * key);
    color += hue * (.13 + .4 * flow) * energy;
    color += mix(hue, vec3(1.), .5) * (.2 * key + .21 * streak) * (value + .13 + edge * .38);
    color += hue * (.065 + .24 * edge) * (.48 + .48 * reflection);
    color = mix(color, color.bgr * vec3(.65,.81,1.4), uTravel * .49);
    outColor = vec4(color, baked.a);
  }`

export function mountPrism(canvas: HTMLCanvasElement, image: HTMLImageElement): Painter | undefined {
  // The only GL pass is this mesh. Atmosphere and particles also work without GL.
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
    premultipliedAlpha: false,
  })
  if (!gl) return
  const program = gl.createProgram()!
  function compile(source: string, type: number) {
    const shader = gl!.createShader(type)!
    gl!.shaderSource(shader, source)
    gl!.compileShader(shader)
    gl!.attachShader(program, shader)
    gl!.deleteShader(shader)
  }
  compile(vertex, gl.VERTEX_SHADER)
  compile(fragment, gl.FRAGMENT_SHADER)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D)

  const vertices = surface.points.flatMap(([x, y, z]) => {
    const depth = (distance - z) / distance
    return [(x - side / 2) * depth, (side / 2 - y) * depth, z, x / side, y / side]
  })
  const points = gl.createBuffer()
  const faces = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, points)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(surface.faces.flat()), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12)
  gl.enable(gl.DEPTH_TEST)
  const projection = gl.getUniformLocation(program, 'uMvp')
  const time = gl.getUniformLocation(program, 'uTime')
  const pointer = gl.getUniformLocation(program, 'uPointer')
  const progress = gl.getUniformLocation(program, 'uTravel')
  const camera = new PerspectiveCamera((Math.atan(viewport / (distance * 2)) * 360) / Math.PI, 1, 5, 5000)
  const origin = new Vector3()
  const rotation = new Euler()
  const model = new Matrix4()
  const mvp = new Matrix4()
  const resize = new ResizeObserver(() => {
    const size = Math.min(1550, Math.round(canvas.clientWidth * devicePixelRatio))
    canvas.width = canvas.height = size
    gl.viewport(0, 0, size, size)
  })
  resize.observe(canvas)
  let lost = false
  const fallback = () => {
    lost = true
    canvas.closest('.environment')?.classList.remove('lit')
  }
  canvas.addEventListener('webglcontextlost', fallback)
  return {
    draw({ x, y, time: t, travel }) {
      if (lost) return
      camera.position.set(
        x * 168 + travel * 490,
        -y * 86 + travel * 460,
        distance - travel * 480 + Math.sin(t * 0.48) * 36,
      )
      camera.lookAt(origin)
      camera.updateMatrixWorld()
      rotation.set(
        -y * 0.084 + 0.056 * Math.sin(t * 0.56) + travel * 0.27,
        -x * 0.09 + 0.084 * Math.sin(0.49 * t) - travel * 0.75,
        travel * 0.24,
      )
      model.makeRotationFromEuler(rotation)
      mvp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(model)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix4fv(projection, false, mvp.elements)
      gl.uniform1f(time, t)
      gl.uniform1f(progress, travel)
      gl.uniform2f(pointer, x, y)
      gl.drawElements(gl.TRIANGLES, surface.faces.length * 3, gl.UNSIGNED_SHORT, 0)
    },
    destroy() {
      resize.disconnect()
      canvas.removeEventListener('webglcontextlost', fallback)
      gl.deleteTexture(texture)
      gl.deleteBuffer(points)
      gl.deleteBuffer(faces)
      gl.deleteProgram(program)
    },
  }
}
