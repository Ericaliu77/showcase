import * as THREE from 'three';

export class ShaderOrb extends THREE.Mesh {
  private readonly materialRef: THREE.ShaderMaterial;

  constructor() {
    const geometry = new THREE.IcosahedronGeometry(1.35, 48);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
      },
      vertexShader: `
        uniform float uTime;
        uniform vec2 uPointer;
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          vNormal = normal;
          vPosition = position;
          float wave = sin(position.y * 4.0 + uTime * 1.4) * 0.05;
          float pointerPush = length(uPointer) * 0.045;
          vec3 transformed = position + normal * (wave + pointerPush);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uPointer;
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          vec3 base = vec3(0.12, 0.26, 0.66);
          vec3 accent = vec3(1.0, 0.42, 0.18);
          vec3 cool = vec3(0.42, 0.78, 1.0);
          float fresnel = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 2.0);
          float bands = 0.5 + 0.5 * sin(vPosition.y * 8.0 + uTime * 1.7 + uPointer.x * 2.0);
          vec3 color = mix(base, cool, fresnel);
          color = mix(color, accent, bands * 0.22);
          gl_FragColor = vec4(color, 0.92);
        }
      `,
      transparent: true,
    });

    super(geometry, material);
    this.materialRef = material;
  }

  update(time: number, pointer: THREE.Vector2) {
    this.materialRef.uniforms.uTime.value = time;
    this.materialRef.uniforms.uPointer.value.copy(pointer);
    this.rotation.y = time * 0.18 + pointer.x * 0.12;
    this.rotation.x = pointer.y * 0.08;
  }
}
