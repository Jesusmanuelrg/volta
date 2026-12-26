// What the shots of the city build for themselves; src/film/props.js takes these in.
import * as THREE from 'three';
const BLEND = 'smoothstep(2200., 4000.';

export const CITY = {
  /** The sea near by goes on to `near` metres from the lens and only then, up to `far`, turns into the plain sheet of the horizon. In the game that happens much closer, and from the air one sees where the cells of the city end. */
  sea(L, near = 7000, far = 11000) {
    const m = L.scene.userData.horizon.mSea, build = m.onBeforeCompile, key = m.customProgramCacheKey, o = new THREE.Object3D();
    m.onBeforeCompile = function (s, r) { build.call(this, s, r); if (!s.fragmentShader.includes(BLEND)) throw new Error(`film: the sea of the horizon no longer blends with ${BLEND}; look at mSea in src/horizon.js`); s.fragmentShader = s.fragmentShader.replace(BLEND, `smoothstep(${near.toFixed(1)}, ${far.toFixed(1)}`); };
    m.customProgramCacheKey = () => `${key.call(m)} film ${near} ${far}`; m.needsUpdate = true;
    o.dispose = () => { m.onBeforeCompile = build; m.customProgramCacheKey = key; m.needsUpdate = true; }; return o;
  },
};
