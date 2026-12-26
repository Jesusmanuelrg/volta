import { BufferAttribute, BufferGeometry, Color, Matrix4, MeshStandardMaterial, SkinnedMesh, SRGBColorSpace } from 'three';
import { PEOPLE } from '../together/people.js';
import { LOOKS } from '../people/head/looks.js';
import { buf, image } from '../hero/clothes.js';
import { texture } from '../hero/skin.js';
import { builds, shape, rest } from './swim-build.js';
import { neckline } from './swim-neck.js';

export const colours = {
  Atlantic: { design: 'Ivory trim', base: 0x123959, accent: 0xffedc4 },
  Coral: { design: 'Hibiscus print', base: 0xba352d, accent: 0xffc694 },
  Pine: { design: 'Racing stripes', base: 0x106156, accent: 0xafe8ca },
  Sol: { design: 'Sunset bands', base: 0xf29a19, accent: 0xaf3120 },
  Cove: { design: 'Ocean waves', base: 0x1350a0, accent: 0x73dded },
  Fig: { design: 'Polka dots', base: 0x6a244c, accent: 0xffe6dc },
};

export function changingRoom(id) {
  const look = LOOKS[id];
  if (!PEOPLE.some(p => p.id === id) || !(look?.years >= 18) || look.likeness) return null;
  return look.sex === 'm' ? 'men' : 'women';
}

/** A complete clothed body with bare feet. No separate layer under the suit. */
export async function swimwear(hero, sharedDetail) {
  const id = hero.look.person, room = changingRoom(id);
  if (!room) throw new Error('No adult player selected');
  const male = room === 'men';
  const response = await fetch(`./data/wear/swim${male ? '-m' : ''}.json`);
  if (!response.ok) throw new Error(`Swimwear: ${response.status}`);
  const data = await response.json();
  const detail = sharedDetail ?? texture(await image('./data/wear/swim-detail.webp'));
  const build = builds[id], height = hero.root.scale.y;
  const geometry = new BufferGeometry();
  const pos = Float32Array.from(new Int16Array(buf(data.pos)), v => v / 10000);
  const panel = new Uint8Array(buf(data.fabric));
  geometry.setAttribute('position', new BufferAttribute(pos.slice(), 3));
  shape(geometry.attributes.position, build);
  geometry.setAttribute('pattern', new BufferAttribute(pos, 3));
  geometry.setAttribute('hem', new BufferAttribute(new Uint8Array(buf(data.edge)), 1, true));
  geometry.setAttribute('skinIndex', new BufferAttribute(new Uint8Array(buf(data.si)), 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(new Uint8Array(buf(data.sw)), 4, true));
  geometry.setIndex(new BufferAttribute(new Uint16Array(buf(data.ix)), 1));
  geometry.setAttribute('panel', new BufferAttribute(panel, 1));
  geometry.setAttribute('openSky', new BufferAttribute(new Uint8Array(buf(data.ao)), 1, true));
  const [r, g, b] = hero.face.h.d.meta.tone;
  const skin = new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
  skin.multiplyScalar(.78 + .23 * Math.min(1, skin.g * 2.45));
  skin.r *= .954;
  const neck = neckline(hero, skin, geometry, data.rim);
  geometry.computeVertexNormals();
  const material = new MeshStandardMaterial({ roughness: .83 });
  const cloth = { value: new Color() }, accent = { value: new Color() }, design = { value: 0 };
  const mesh = new SkinnedMesh(geometry, material);
  mesh.name = 'Swimwear';
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.visible = false;
  mesh.bind(hero.skel, new Matrix4());
  const shower = { value: 0 };
  material.onBeforeCompile = shader => {
    shader.uniforms.uShower = shower;
    shader.uniforms.uCloth = cloth;
    shader.uniforms.uAccent = accent;
    shader.uniforms.uDesign = design;
    shader.uniforms.uTone = { value: skin };
    shader.uniforms.uDetail = { value: detail };
    shader.uniforms.uHair = { value: build.hair };
    shader.uniforms.uMale = { value: +male };
    const attributes = 'varying vec2 vLight; varying vec4 vSuit;\n';
    shader.vertexShader = 'attribute vec3 pattern; attribute float panel, openSky, hem;\n' + attributes + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuit = vec4(pattern,panel); vLight = vec2(openSky,hem);');
    shader.fragmentShader = attributes + 'uniform float uShower, uHair, uMale, uDesign; uniform sampler2D uDetail; uniform vec3 uCloth, uTone, uAccent;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      vec3 vPattern = vSuit.xyz;
      float x = abs(vPattern.x), y = vPattern.y, z = vPattern.z;
      if(vSuit.w > .5) {
        bool shorts = vSuit.w > 2.5;
        float side = smoothstep(.134,.138,x + .012 * sin(13. * y));
        float stripe = shorts ? min(abs(y - .978), abs(y - .72)) : min(abs(y - 1.19), abs(y - (.927 + .03 * smoothstep(.02,.166,x))));
        float band = 1. - smoothstep(.001,.003, stripe);
        vec2 uv = vec2(vPattern.x + .33 * z, y);
        if (uDesign == 1. || uDesign == 5.) {
          vec2 tile = uv * (uDesign == 1. ? 19. : 31.);
          tile.x += .5 * mod(floor(tile.y), 2.);
          vec2 p = fract(tile) - .5;
          float r = length(p);
          if (uDesign == 1.) {
            float petal = .29 + .1 * sin(5. * atan(p.y,p.x) + 1.64 * floor(tile.x));
            band = smoothstep(.055,.105,r) * (1. - smoothstep(petal-.024,petal+.024,r));
          } else band = 1. - smoothstep(.115,.19,r);
        } else if (uDesign == 2.) {
          float rail = x + .012 * sin(13.*y);
          band = 1. - smoothstep(.002,.005,min(abs(rail-.126),abs(rail-.14)));
        } else if (uDesign == 3.) {
          float line = y + .33 * vPattern.x;
          band = .88 * smoothstep(.43, .46, fract(line * 12.));
        } else if (uDesign == 4.) {
          float wave = y * 24. + .24 * sin(62. * uv.x);
          band = .83 * smoothstep(.42,.55,sin(wave * 6.283));
        }
        vec3 dye = mix(uCloth, uAccent, band) * mix(1., .71, side);
        if (shorts && y > .961) dye = uCloth * .61;
        if (!shorts) dye *= mix(.54, 1., smoothstep(.02, .22, vLight.y));
        diffuseColor.rgb = dye;
      } else {
        float chin = smoothstep(1.39, 1.526, y) * (1. - smoothstep(.04, .125, x));
        float fold = smoothstep(1.18, 1.32, y) * (1. - smoothstep(1.32, 1.414, y)) * smoothstep(.086, .148, x) * (1. - smoothstep(.149, .204, x));
        float limb = smoothstep(.14, .21, x);
        float warmth = .11 * (exp(-abs(y-.512)*22.) + limb * exp(-abs(y-1.19)*28.));
        float torso = smoothstep(.98, 1.005, y) * (1. - smoothstep(1.43, 1.48, y)) * (1. - smoothstep(.124, .165, x));
        float front = torso * (1. - smoothstep(-.04, .015, z));
        vec3 print = texture2D(uDetail, vec2(vPattern.x + .256, y - .98) / .512).rgb;
        vec2 st = vec2(vPattern.x + .33*z, y + z * .33) * 2. + vec2(uHair,.17);
        float fuzz = texture2D(uDetail, fract(st)).g;
        float arms = smoothstep(.194, .285, x) * smoothstep(.98, 1.035, y);
        float legs = smoothstep(.063, .168, y) * (1. - smoothstep(.57, .81, y));
        float strands = uHair * (print.r * front + .69 * fuzz * (arms + legs));
        vec3 pigment = vec3(1.+warmth, 1.-warmth*.45, 1.-warmth*.6);
        float n = length(vec2(x-.096, (y-1.271)*1.13));
        float chest = uMale * front * (1. - smoothstep(.010, .014, n));
        pigment *= mix(vec3(1.), vec3(.65,.39,.33), chest);
        pigment *= 1. - .38 * chest * (1. - smoothstep(.002, .004, n));
        pigment *= 1. + front * (print.b - .5) * 1.65;
        pigment *= 1. - .075 * torso * smoothstep(.04,.084,z) * exp(-x*70.);
        diffuseColor.rgb = uTone * (1. + .11 * chin - .12 * fold) * pigment * max(.15, 1. - strands * 1.58);
      }
      float neck = smoothstep(1.403, 1.502, y) * (1. - smoothstep(.05,.113,x));
      float openSky = mix(vLight.x, .974, neck);
      diffuseColor.rgb *= mix(.18, 1., openSky * openSky) * (.8 + .2 * smoothstep(.0,.045, y));`).replace('#include <opaque_fragment>', `
      if(uShower > .5 && vPattern.y > .51 && vPattern.y < 1.53) {
        vec2 cell = floor(gl_FragCoord.xy / 19.);
        float tint = fract(sin(dot(cell, vec2(15.297, 69.13))) * 2098.3);
        outgoingLight = mix(vec3(.24,.34,.37), vec3(.91,.91,.85), tint);
      }
      #include <opaque_fragment>`);
    neck.body(shader);
  };
  function dye(value) {
    cloth.value.set(value.base);
    accent.value.set(value.accent);
    design.value = Object.values(colours).indexOf(value);
  }
  dye(colours.Atlantic);
  function wear(on) {
    hero.root.scale.y = on ? height * build.height : height;
    hero.activity(on ? mesh : null);
    neck.wear(on);
  }
  mesh.relax = (pose, speed) => rest(pose, speed, build);
  hero.root.add(mesh);
  function dispose() {
    if (hero.kit === mesh) wear(false);
    neck.dispose();
    mesh.removeFromParent();
    geometry.dispose();
    material.dispose();
    if (!sharedDetail) {
      detail.image.close();
      detail.dispose();
    }
  }
  return { mesh, wear, dye, shower, detail, dispose };
}
