import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

interface PhenomenaCanvasProps {
  colors: {
    color1: string;
    color2: string;
    color3: string;
  };
  intensity: number;
  speed: number;
}

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  uniform float u_intensity;
  uniform float u_speed;
  
  varying vec2 vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy) );
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ; m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.50));
    for (int i = 0; i < 5; ++i) {
      v += a * snoise(p);
      p = rot * p * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 st = gl_FragCoord.xy/u_resolution.xy;
    st.x *= u_resolution.x/u_resolution.y;

    vec2 q = vec2(0.);
    q.x = fbm( st + 0.00 * u_time * u_speed);
    q.y = fbm( st + vec2(1.0));

    vec2 r = vec2(0.);
    r.x = fbm( st + 1.0 * q + vec2(1.7,9.2)+ 0.15 * u_time * u_speed );
    r.y = fbm( st + 1.0 * q + vec2(8.3,2.8)+ 0.126 * u_time * u_speed);

    float f = fbm(st + r);

    vec3 color = mix(u_color1, u_color2, clamp((f*f)*4.0,0.0,1.0));
    color = mix(color, u_color3, clamp(length(q),0.0,1.0));
    color = mix(color, vec3(1.0, 1.0, 1.0), clamp(length(r.x),0.0,1.0));

    vec3 finalColor = (f*f*f+.6*f*f+.5*f)*color * u_intensity;
    float vignette = length(vUv - 0.5) * 1.5;
    finalColor = mix(finalColor, vec3(0.0), vignette * 0.8);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const PhenomenaCanvas: React.FC<PhenomenaCanvasProps> = ({ colors, intensity, speed }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const uniformsRef = useRef<any>(null);
  const targetColorsRef = useRef({
    c1: new THREE.Color(),
    c2: new THREE.Color(),
    c3: new THREE.Color(),
  });
  const currentColorsRef = useRef({
    c1: new THREE.Color(),
    c2: new THREE.Color(),
    c3: new THREE.Color(),
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const uniforms = {
      u_time: { value: 0.0 },
      u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      u_color1: { value: new THREE.Color(colors.color1) },
      u_color2: { value: new THREE.Color(colors.color2) },
      u_color3: { value: new THREE.Color(colors.color3) },
      u_intensity: { value: intensity },
      u_speed: { value: speed }
    };
    uniformsRef.current = uniforms;

    currentColorsRef.current.c1.set(colors.color1);
    currentColorsRef.current.c2.set(colors.color2);
    currentColorsRef.current.c3.set(colors.color3);
    targetColorsRef.current.c1.set(colors.color1);
    targetColorsRef.current.c2.set(colors.color2);
    targetColorsRef.current.c3.set(colors.color3);

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthWrite: false
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      uniforms.u_time.value = clock.getElapsedTime();

      // Smooth color interpolation
      currentColorsRef.current.c1.lerp(targetColorsRef.current.c1, 0.02);
      currentColorsRef.current.c2.lerp(targetColorsRef.current.c2, 0.02);
      currentColorsRef.current.c3.lerp(targetColorsRef.current.c3, 0.02);

      uniforms.u_color1.value.copy(currentColorsRef.current.c1);
      uniforms.u_color2.value.copy(currentColorsRef.current.c2);
      uniforms.u_color3.value.copy(currentColorsRef.current.c3);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (uniformsRef.current) {
      targetColorsRef.current.c1.set(colors.color1);
      targetColorsRef.current.c2.set(colors.color2);
      targetColorsRef.current.c3.set(colors.color3);
      uniformsRef.current.u_intensity.value = intensity;
      uniformsRef.current.u_speed.value = speed;
    }
  }, [colors, intensity, speed]);

  return <div ref={containerRef} id="webgl-container" style={{ position: 'fixed', inset: 0, zIndex: 0 }} />;
};

export default PhenomenaCanvas;
