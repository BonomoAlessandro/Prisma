// Übersetzt die Prototyp-Shader einzeln und meldet Fehler
const g2 = R.getContext();
out.webgl2 = R.capabilities.isWebGL2;
out.shader = {};
for (const k of ['p6zone', 'p7zone']) {
  const m = MAT[k];
  const sh = g2.createShader(g2.FRAGMENT_SHADER);
  const kopf = '#version 300 es\n#define varying in\nout highp vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n#define texture2D texture\nprecision highp float;\nuniform mat4 viewMatrix; uniform vec3 cameraPosition;\n';
  g2.shaderSource(sh, kopf + m.fragmentShader); g2.compileShader(sh);
  out.shader[k] = g2.getShaderParameter(sh, g2.COMPILE_STATUS) ? 'ok' : g2.getShaderInfoLog(sh).slice(0, 400);
}
return JSON.stringify(out);
