// Resplandor: lo que brilla sangra luz. Si el equipo no lo soporta, se dibuja sin resplandor.
let composer = null;
try {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  composer = new THREE.EffectComposer(renderer, rt);
  composer.addPass(new THREE.RenderPass(scene, camera));
  composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.15, 1.25));
  composer.addPass(
    new THREE.ShaderPass({
      uniforms: { tDiffuse: { value: null }, gain: { value: 1.08 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader:
        "uniform sampler2D tDiffuse; uniform float gain; varying vec2 vUv; void main(){ vec3 x = texture2D(tDiffuse, vUv).rgb * gain; vec3 c = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); float d = distance(vUv, vec2(0.5)); c *= 1.0 - 0.38 * smoothstep(0.35, 0.85, d); gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0); }",
    }),
  );
} catch (error) {
  composer = null;
}
