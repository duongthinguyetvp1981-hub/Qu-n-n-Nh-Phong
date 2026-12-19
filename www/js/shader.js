/* ───────── WebGL GLSL Post-Processing Shader: Color Grading + Vignette + Warm Bloom + UV Pond Ripple + Dynamic Lights ───────── */
const FX = (() => {
  const MAX_LIGHTS = 24;
  let glCv = null, gl = null, prog = null, vbo = null, tex = null;
  let u = null, ok = false, tried = false;
  const lightPosArr = new Float32Array(MAX_LIGHTS * 4);
  const lightColArr = new Float32Array(MAX_LIGHTS * 3);

  const VS = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
      v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    }
  `;

  const FS = `
    #ifdef GL_ES
    precision highp float;
    #endif

    uniform sampler2D u_tex;
    uniform vec2 u_texSize;
    uniform vec2 u_texel;
    uniform float u_time;
    uniform float u_night;
    uniform float u_dusk;
    uniform float u_morn;
    uniform float u_interior;
    uniform float u_shrine;
    uniform float u_bloomGain;
    uniform float u_vigGain;
    uniform vec4 u_pond;
    uniform int u_lightCount;
    uniform vec4 u_lights[${MAX_LIGHTS}];
    uniform vec3 u_lightCols[${MAX_LIGHTS}];

    varying vec2 v_uv;

    vec3 warmFilter(vec2 suv) {
      vec3 c = texture2D(u_tex, clamp(suv, 0.002, 0.998)).rgb;
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      float warmDiff = (c.r - c.b) * 1.18 + max(0.0, c.g - c.b) * 0.38;
      float isWarm = smoothstep(0.30, 0.64, warmDiff) * smoothstep(0.54, 0.88, max(c.r, lum));
      float whiteHot = smoothstep(0.90, 0.99, lum) * smoothstep(0.12, 0.28, c.r - c.b);
      float w = clamp(isWarm + whiteHot * 0.52, 0.0, 1.0);
      return c * vec3(1.06, 0.96, 0.82) * w;
    }

    vec3 sampleBloom(vec2 uv) {
      vec3 b = warmFilter(uv) * 0.17;
      vec2 t1 = u_texel * 2.0;
      vec2 t2 = u_texel * 4.8;
      vec2 t3 = u_texel * 8.6;
      b += (warmFilter(uv + vec2( t1.x,  0.0)) + warmFilter(uv + vec2(-t1.x,  0.0))
          + warmFilter(uv + vec2( 0.0,  t1.y)) + warmFilter(uv + vec2( 0.0, -t1.y))) * 0.072;
      b += (warmFilter(uv + vec2( t1.x,  t1.y)) + warmFilter(uv + vec2(-t1.x,  t1.y))
          + warmFilter(uv + vec2( t1.x, -t1.y)) + warmFilter(uv + vec2(-t1.x, -t1.y))) * 0.048;
      b += (warmFilter(uv + vec2( t2.x,  t2.y)) + warmFilter(uv + vec2(-t2.x,  t2.y))
          + warmFilter(uv + vec2( t2.x, -t2.y)) + warmFilter(uv + vec2(-t2.x, -t2.y))) * 0.046;
      b += (warmFilter(uv + vec2( t2.x,  0.0)) + warmFilter(uv + vec2(-t2.x,  0.0))
          + warmFilter(uv + vec2( 0.0,  t2.y)) + warmFilter(uv + vec2( 0.0, -t2.y))) * 0.036;
      b += (warmFilter(uv + vec2( t3.x,  0.0)) + warmFilter(uv + vec2(-t3.x,  0.0))
          + warmFilter(uv + vec2( 0.0,  t3.y)) + warmFilter(uv + vec2( 0.0, -t3.y))) * 0.028;
      b += (warmFilter(uv + vec2( t3.x,  t3.y)) + warmFilter(uv + vec2(-t3.x,  t3.y))
          + warmFilter(uv + vec2( t3.x, -t3.y)) + warmFilter(uv + vec2(-t3.x, -t3.y))) * 0.018;
      return b;
    }

    float pondCaustics(vec2 p, float t) {
      float w1 = sin(p.x * 16.0 + t * 1.6 + sin(p.y * 12.0 - t * 1.1));
      float w2 = sin(p.y * 22.0 - t * 1.3 + cos(p.x * 14.0 + t * 0.9));
      float w3 = sin((p.x + p.y) * 18.0 + t * 1.9);
      float c = (w1 + w2 + w3 * 0.6) / 2.6;
      return smoothstep(0.42, 0.96, c);
    }

    void main() {
      // 1. Gợn sóng mặt nước & caustics dịu nhẹ trong vùng Ao Bán Nguyệt (u_pond)
      vec2 uv = v_uv;
      float pondMask = 0.0;
      float pondEdge = 0.0;
      float rippleWave = 0.0;
      float caustic = 0.0;
      if (u_pond.z > 0.001) {
        vec2 pd = (v_uv - u_pond.xy) / u_pond.zw;
        float dist2 = dot(pd, pd);
        if (dist2 < 1.0) {
          pondMask = 1.0 - smoothstep(0.58, 0.97, dist2);
          float topFade = smoothstep(-0.90, -0.28, pd.y);
          pondMask *= mix(0.42, 1.0, topFade);
          pondEdge = smoothstep(0.56, 0.94, dist2) * (1.0 - smoothstep(0.95, 1.02, dist2));
          rippleWave = sin(v_uv.y * 80.0 + u_time * 3.0);
          float harm1 = sin(v_uv.y * 142.0 - u_time * 2.1 + v_uv.x * 24.0) * 0.00075;
          float harm2 = cos(v_uv.x * 58.0 + u_time * 1.7 - v_uv.y * 36.0) * 0.00045;
          uv.x += (rippleWave * 0.0020 + harm1) * pondMask;
          uv.y += harm2 * pondMask;
          caustic = pondCaustics(pd * vec2(1.8, 1.3), u_time) * pondMask;
        }
      }

      // Giữ sắc nét pixel art ngoài ao, gợn sóng mượt bên trong ao
      vec2 pixUv = (floor(uv * u_texSize) + 0.5) * u_texel;
      vec2 sampleUv = mix(pixUv, uv, smoothstep(0.02, 0.14, pondMask));
      vec3 base = texture2D(u_tex, clamp(sampleUv, 0.001, 0.999)).rgb;

      // 2. Hào quang đèn lồng & bếp lửa (Warm Bloom)
      vec3 bloom = sampleBloom(uv);

      // 3. Ánh sáng điểm động (Dynamic Point Lights)
      vec3 pointCol = vec3(0.0);
      float lightMask = 0.0;
      for (int i = 0; i < ${MAX_LIGHTS}; i++) {
        if (i >= u_lightCount) break;
        vec4 ld = u_lights[i];
        vec2 d = vec2(v_uv.x - ld.x, (v_uv.y - ld.y) * 0.5625);
        float dist = length(d) / max(ld.z, 0.001);
        float atten = clamp(1.0 - dist, 0.0, 1.0);
        atten = atten * atten * (2.4 - 1.4 * atten);
        float flick = 0.92 + 0.055 * sin(u_time * 6.4 + ld.x * 53.0 + ld.y * 29.0)
                            + 0.025 * sin(u_time * 11.7 + ld.y * 41.0);
        float w = atten * ld.w * flick;
        pointCol += u_lightCols[i] * w;
        lightMask += w;
      }

      // 4. Chuyển sắc Ngày–Đêm điện ảnh (giữ pixel art trong trẻo & highlight ấm)
      float lum = dot(base, vec3(0.299, 0.587, 0.114));
      float warmSelf = clamp(dot(warmFilter(sampleUv), vec3(0.52)) * 1.45 + dot(bloom, vec3(0.52)) * 1.15, 0.0, 1.0);
      float warmProt = clamp(lightMask * 1.12 + warmSelf * 0.92, 0.0, 0.95);
      float dayAmt = clamp(1.0 - u_morn - u_dusk - u_night, 0.0, 1.0);

      vec3 col = base;

      // Trưa / Ban ngày: nắng ấm rực rỡ, giữ chi tiết xanh lá & gạch ngói trong trẻo
      if (dayAmt > 0.001 && u_shrine < 0.99) {
        vec3 midLift = mix(vec3(0.97, 0.99, 1.01), vec3(1.05, 1.02, 0.95), smoothstep(0.22, 0.85, lum));
        vec3 dayCol = col * midLift;
        float dayLum = dot(dayCol, vec3(0.299, 0.587, 0.114));
        dayCol = mix(vec3(dayLum), dayCol, 1.06);
        col = mix(col, dayCol, dayAmt * 0.52 * (1.0 - u_interior * 0.45) * (1.0 - u_shrine));
      }

      // Sáng sớm: nắng vàng nghiêng từ góc trên-trái, bóng râm phảng phất xanh sương mai
      if (u_morn > 0.001) {
        float sunDir = clamp(1.15 - (v_uv.x * 0.65 + v_uv.y * 0.55), 0.0, 1.0);
        vec3 mornShadow = mix(vec3(0.90, 0.95, 1.04), vec3(0.96, 0.95, 0.98), u_interior);
        vec3 mornHigh = vec3(1.09, 1.02, 0.88);
        vec3 mornGrade = col * mix(mornShadow, mornHigh, smoothstep(0.18, 0.82, lum));
        mornGrade += vec3(0.055, 0.036, 0.006) * sunDir * (0.35 + 0.65 * lum) * (1.0 - u_interior * 0.5);
        col = mix(col, mornGrade, u_morn * 0.72);
      }

      // Hoàng hôn: hổ phách–tím hồng điện ảnh, giữ highlight ấm lửa/đèn, đẩy bóng tối sang xanh chàm/tím sâu
      if (u_dusk > 0.001) {
        vec3 duskShadow = mix(vec3(0.32, 0.27, 0.58), vec3(0.54, 0.42, 0.64), u_interior);
        vec3 duskMid = mix(vec3(0.98, 0.66, 0.60), vec3(0.94, 0.72, 0.62), u_interior);
        vec3 duskHigh = vec3(1.18, 0.86, 0.56);
        vec3 splitTint = lum < 0.48
          ? mix(duskShadow, duskMid, smoothstep(0.10, 0.48, lum))
          : mix(duskMid, duskHigh, smoothstep(0.48, 0.88, lum));
        vec3 duskCol = col * splitTint;
        float skyGlow = (1.0 - smoothstep(0.0, 0.65, v_uv.y)) * (1.0 - u_interior);
        duskCol += vec3(0.06, 0.025, 0.045) * skyGlow;
        duskCol = mix(duskCol, col * vec3(1.10, 0.96, 0.82), warmProt);
        col = mix(col, duskCol, u_dusk * (1.0 - 0.28 * u_interior));
      }

      // Ban đêm: đêm trăng xanh chàm sâu kèm hào quang đèn lồng ấm sắc nét
      if (u_night > 0.001) {
        vec3 indigoShadow = mix(vec3(0.11, 0.17, 0.46), vec3(0.28, 0.32, 0.56), u_interior);
        vec3 moonMid = mix(vec3(0.26, 0.36, 0.68), vec3(0.46, 0.50, 0.74), u_interior);
        vec3 moonHigh = mix(vec3(0.50, 0.62, 0.92), vec3(0.68, 0.72, 0.92), u_interior);
        vec3 nightTint = lum < 0.46
          ? mix(indigoShadow, moonMid, smoothstep(0.08, 0.46, lum))
          : mix(moonMid, moonHigh, smoothstep(0.46, 0.90, lum));
        vec3 nightCol = col * nightTint;
        nightCol += vec3(0.012, 0.024, 0.068) * (1.0 - lum) * (1.0 - u_interior);
        // Giữ nguyên sắc ấm rực rỡ của đèn lồng, lửa bếp, nến
        nightCol = mix(nightCol, col * vec3(1.08, 0.98, 0.88), warmProt);
        col = mix(col, nightCol, u_night);
      }

      // Điện Thờ: sắc gỗ trầm ấm áp, ánh vàng nến trang nghiêm
      if (u_shrine > 0.001) {
        vec3 shShadow = vec3(0.62, 0.44, 0.42);
        vec3 shHigh = vec3(1.12, 0.95, 0.76);
        vec3 shrineGrade = col * mix(shShadow, shHigh, smoothstep(0.16, 0.84, lum));
        shrineGrade = mix(shrineGrade, col * vec3(1.08, 0.96, 0.82), warmProt * 0.62);
        col = mix(col, shrineGrade, u_shrine * 0.68);
      }

      // Cộng ánh sáng điểm động, Warm Bloom, & phản chiếu caustics trong vùng Ao Bán Nguyệt
      float lightLift = 0.24 + 0.40 * u_night + 0.18 * u_dusk + 0.22 * u_shrine;
      col += base * pointCol * (lightLift * 0.92) + pointCol * (0.085 + 0.16 * u_night + 0.09 * u_shrine);
      col += bloom * u_bloomGain * (1.0 + 0.14 * u_night + 0.10 * u_dusk);

      if (pondMask > 0.001) {
        vec3 waterGlintCol = mix(vec3(0.60, 0.86, 0.80), vec3(1.0, 0.76, 0.56), u_dusk * 0.85);
        waterGlintCol = mix(waterGlintCol, vec3(0.56, 0.74, 0.98), u_night * 0.80);
        float glint = smoothstep(0.76, 1.0, rippleWave) * 0.09 + caustic * (0.08 + 0.05 * dayAmt + 0.06 * u_morn);
        col += waterGlintCol * glint * pondMask;
        // Chiều sâu viền bờ rêu sát mép gạch
        col *= (1.0 - pondEdge * 0.14 * (1.0 - u_night * 0.35));
      }

      // Soft highlight roll-off nhẹ để ánh đèn overlapping vẫn mềm mượt không bị cháy trắng
      vec3 hiOver = max(vec3(0.0), col - vec3(0.86));
      col = min(col, vec3(0.86)) + hiOver / (vec3(1.0) + hiOver * 0.65);

      // 5. Vignette mượt điện ảnh
      vec2 vc = (v_uv - 0.5) * vec2(1.02, 0.90);
      float vig = smoothstep(0.24, 0.78, dot(vc, vc));
      vec3 cornerCol = mix(vec3(0.04, 0.07, 0.18), vec3(0.11, 0.05, 0.04), u_shrine);
      cornerCol = mix(cornerCol, vec3(0.10, 0.05, 0.14), u_dusk * 0.55);
      col = mix(col, col * 0.42 + cornerCol * 0.10, vig * u_vigGain);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('Shader compile error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function init() {
    if (tried) return ok;
    tried = true;
    try {
      glCv = document.createElement('canvas');
      const opts = { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: false };
      gl = glCv.getContext('webgl', opts) || glCv.getContext('experimental-webgl', opts);
      if (!gl) return false;
      const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS);
      if (!vs || !fs) return false;
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('Shader link error:', gl.getProgramInfoLog(prog));
        return false;
      }
      gl.useProgram(prog);
      vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const locPos = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      u = {};
      for (const k of ['u_tex', 'u_texSize', 'u_texel', 'u_time', 'u_night', 'u_dusk', 'u_morn', 'u_interior', 'u_shrine', 'u_bloomGain', 'u_vigGain', 'u_pond', 'u_lightCount', 'u_lights', 'u_lightCols']) {
        u[k] = gl.getUniformLocation(prog, k) || gl.getUniformLocation(prog, k + '[0]');
      }
      ok = true;
    } catch (e) {
      console.warn('WebGL fallback to Canvas2D:', e);
      ok = false;
    }
    return ok;
  }

  function render(srcCanvas, outW, outH, p) {
    if (!init()) return null;
    if (glCv.width !== outW || glCv.height !== outH) {
      glCv.width = Math.max(1, outW | 0);
      glCv.height = Math.max(1, outH | 0);
      gl.viewport(0, 0, glCv.width, glCv.height);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
    gl.uniform1i(u.u_tex, 0);
    gl.uniform2f(u.u_texSize, srcCanvas.width, srcCanvas.height);
    gl.uniform2f(u.u_texel, 1 / srcCanvas.width, 1 / srcCanvas.height);
    gl.uniform1f(u.u_time, p.time || 0);
    gl.uniform1f(u.u_night, p.night || 0);
    gl.uniform1f(u.u_dusk, p.dusk || 0);
    gl.uniform1f(u.u_morn, p.morn || 0);
    gl.uniform1f(u.u_interior, p.interior || 0);
    gl.uniform1f(u.u_shrine, p.shrine || 0);
    gl.uniform1f(u.u_bloomGain, p.bloomGain ?? 0.35);
    gl.uniform1f(u.u_vigGain, p.vigGain ?? 0.16);
    const pd = p.pond || [0, 0, 0, 0];
    gl.uniform4f(u.u_pond, pd[0], pd[1], pd[2], pd[3]);

    const ls = p.lights || [], cnt = Math.min(MAX_LIGHTS, ls.length);
    for (let i = 0; i < cnt; i++) {
      const l = ls[i], b4 = i * 4, b3 = i * 3;
      lightPosArr[b4] = l.x; lightPosArr[b4 + 1] = l.y; lightPosArr[b4 + 2] = l.r; lightPosArr[b4 + 3] = l.w;
      const c = l.col || [1.0, 0.72, 0.32];
      lightColArr[b3] = c[0]; lightColArr[b3 + 1] = c[1]; lightColArr[b3 + 2] = c[2];
    }
    gl.uniform1i(u.u_lightCount, cnt);
    gl.uniform4fv(u.u_lights, lightPosArr);
    gl.uniform3fv(u.u_lightCols, lightColArr);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return glCv;
  }

  return { init, render, get ok() { return ok; } };
})();
const ShaderOverlay = FX;
