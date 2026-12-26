// Night lighting: a soft painted environment for reflections, a warm key light with shadows, cool fill.
import * as THREE from 'three';
import { lit, box } from './kit.js';

export function lightScene(renderer, scene) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#1a1e38');
  for (const [color, power, w, h, x, y, z] of [['#ffd2a0', 3, 8, 1, 0, 9, 0], ['#8a9bff', 2.2, 1, 6, -10, 3, 2], ['#ff8fc8', 1.2, 1, 4, 10, 2, -4], ['#ffe6c8', 1.6, 6, 3, 4, 3, 10], ['#4a5a9a', .8, 14, 2, 0, 1, -10]]) {
    const m = box(room, w, h, .2, lit(color, power), x, y, z, 0); m.lookAt(0, 0, 0);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, .06).texture;
  scene.environmentIntensity = .55;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight('#b9c4ff', '#5a3b28', 1.05));
  const sun = new THREE.DirectionalLight('#ffd9ae', 2.5);
  sun.position.set(13, 27, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 5, far: 75 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  sun.shadow.radius = 3;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#7f90ff', .65); fill.position.set(-16, 10, 10); scene.add(fill);
  // warm and coloured pools of light where people gather
  for (const [color, power, x, y, z] of [['#ffb35c', 16, -12, 2.6, 8.5], ['#ffc98a', 7, 12.8, 2.8, 8.3], ['#ff5fc8', 9, -14, 3.6, 8], ['#6d7dff', 8, -8.5, 2.2, 9.4]]) {
    const l = new THREE.PointLight(color, power, 9, 1.8); l.position.set(x, y, z); scene.add(l);
  }
}

// Gentle vignette and warmth, applied after tone mapping.
export const GRADE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.299,.587,.114));
      c = mix(vec3(l), c, 1.08);                               // richness
      c = c * c * (3.0 - 2.0 * c) * .22 + c * .78;             // a touch of contrast
      c += vec3(.006,.002,.018) * (1.0 - l);                   // cool shadows
      vec2 d = (vUv - .5) * vec2(1.15, 1.0);
      c *= 1.0 - smoothstep(.28, .82, dot(d, d) * 1.7) * .42;  // vignette
      gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) / 255.0, 1.0);
    }`,
};
