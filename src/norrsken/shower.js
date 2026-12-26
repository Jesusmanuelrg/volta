import { BoxGeometry, CanvasTexture, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { INDEX } from '../hero/rig.js';

const smooth = t => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));

/** Dimensions in house metres. The two moving doors fill openings left by the room bake. */
export function changingFixtures(level, rooms, hero) {
  const root = new Group(), cube = new BoxGeometry(), sphere = new SphereGeometry(1, 10, 7);
  const materials = new Set(), instances = [];
  const finish = (color, opacity = 1) => {
    const m = new MeshStandardMaterial({ color, roughness: .69, opacity, transparent: opacity < 1, depthWrite: opacity === 1 });
    materials.add(m);
    return m;
  };
  const white = finish(0xebeae2), metal = finish(0x61584b), wood = finish(0xa8593f);
  const plane = new PlaneGeometry();
  function picture(draw, opacity) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    draw(canvas.getContext('2d'));
    const map = new CanvasTexture(canvas);
    const material = new MeshBasicMaterial({ map, opacity, transparent: true, depthWrite: false });
    materials.add(map);
    materials.add(material);
    return material;
  }
  function box(parent, mat, x, y, z, w, h, d) {
    const mesh = new Mesh(cube, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function many(parent, geometry, material, count) {
    const mesh = new InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    parent.add(mesh);
    instances.push(mesh);
    return mesh;
  }
  const hinges = {};
  for (const [name, room] of Object.entries(rooms)) {
    const locker = new Group(), glass = new Group();
    const woodDoor = room.locker.leaf, glassDoor = room.shower.leaf;
    locker.position.set(woodDoor.x, (woodDoor.y[0] + woodDoor.y[1]) / 2, woodDoor.hinge);
    glass.position.set(glassDoor.hinge, level.info.y, glassDoor.z);
    box(locker, wood, 0, 0, -.2, .029, 1.07, .392);
    box(locker, metal, -.024, -.28, -.34, .028, .14, .019);
    const number = new Mesh(plane, picture(ctx => {
      ctx.fillStyle = '#fff4df';
      ctx.font = 'bold 61px sans-serif';
      ctx.fillText(name === 'women' ? '116' : '216', 6, 90);
    }, .93));
    number.position.set(-.018, .443, -.311);
    number.scale.setScalar(.112);
    number.rotation.y = -Math.PI / 2;
    locker.add(number);
    box(glass, finish(0xb4cbc9, .25), -.4, .275, 0, .795, .35, .014);
    box(glass, finish(0xd0dedb, .9), -.4, 1, 0, .795, 1.1, .014);
    box(glass, finish(0xb4cbc9, .25), -.4, 1.825, 0, .795, .55, .014);
    box(glass, metal, -.72, 1, -.032, .022, .32, .03);
    root.add(locker, glass);
    hinges[name] = { locker, glass };
  }
  const spray = new Group(), mat = new Matrix4();
  const water = many(spray, cube, finish(0xb1e5f5, .52), 112);
  const mist = many(spray, plane, picture(ctx => {
    const cloud = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    cloud.addColorStop(0, '#f5ffff');
    cloud.addColorStop(.52, '#edf8ff66');
    cloud.addColorStop(1, '#e0edee00');
    ctx.fillStyle = cloud;
    ctx.fillRect(0, 0, 128, 128);
  }, .17), 21);
  const bubbles = many(spray, sphere, white, 280);
  const scatter = i => Math.sin(i * 14.51) * Math.cos(i * 7.226);
  for (let i = 0; i < bubbles.count; i++) {
    const pile = i % 13, angle = 2.4 * pile + .49 * scatter(i + 8);
    const r = .015 + .011 * scatter(i + 2), y = .86 + (pile % 2) * .41 + .074 * scatter(i + 3) + .064 * scatter(pile);
    const depth = 1 + .13 * scatter(i + 5);
    bubbles.setMatrixAt(i, mat.makeScale(r, r, r).setPosition(.17 * depth * Math.cos(angle), y, .13 * depth * Math.sin(angle)));
    bubbles.setColorAt(i, new Color(i % 3 ? 0xf8ffff : 0xcadddf));
  }
  spray.visible = false;
  root.add(spray);
  level.group.add(root);
  const towel = new Group();
  const roll = box(towel, white, 0, 0, 0, .18, .083, .105);
  roll.rotation.z = .3;
  box(towel, white, .025, -.097, 0, .128, .22, .066).rotation.z = .17;
  towel.visible = false;
  hero.body.bones[INDEX.handR].add(towel);

  function run(room, t) {
    const { stand, head } = rooms[room].shower;
    spray.position.set(stand[0], level.info.y, stand[1]);
    spray.visible = t > 0;
    if (!spray.visible) return;
    for (let i = 0; i < water.count; i++) {
      const a = i * 2.4, radius = .144 * Math.sqrt((i % 37) / 37), h = 2.1 - ((i * .397 + t * 3.9) % 2.06);
      water.setMatrixAt(i, mat.makeScale(.003, .095, .003).setPosition(radius * Math.cos(a), h, radius * Math.sin(a) + (head.z - stand[1]) * h / 2.14));
    }
    water.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < mist.count; i++) {
      const a = 2.4 * i + t * .4;
      const h = (i * .39 + t * .41) % 2.2, size = .78 * Math.sin(h / 2.2 * Math.PI);
      mist.setMatrixAt(i, mat.makeScale(-size, size * 1.22, -1).setPosition(.22 * Math.sin(a), h, -.27 + .05 * Math.cos(a)));
    }
    mist.instanceMatrix.needsUpdate = true;
  }
  function open(room, door, amount) {
    hinges[room][door].rotation.y = smooth(amount) * (door === 'locker' ? 1.52 : -1.45);
  }
  function dispose() {
    root.removeFromParent();
    towel.removeFromParent();
    for (const disposable of [cube, plane, sphere, ...materials, ...instances]) disposable.dispose();
  }
  return { root, towel, run, open, dispose };
}
