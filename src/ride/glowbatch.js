// hundreds of lamp glows, one draw each kind. Each glow is still { visible, material: { opacity } } to the rest of the
// scene; those are copied into the batch every frame. Additive light, so opacity is just brightness.
import * as THREE from 'three'

export function glowBatch(scene) {
  const batches = []
  // flat: a pool lying on the ground, size x size. Otherwise a halo that always faces the camera.
  function batch(map, size, flat) {
    const list = [], geo = new THREE.PlaneGeometry(1, 1); if (flat) geo.rotateX(-Math.PI / 2)
    const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    if (!flat) mat.onBeforeCompile = s => s.vertexShader = s.vertexShader.replace('#include <project_vertex>',
      'vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.); mvPosition.xy += transformed.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz)); gl_Position = projectionMatrix * mvPosition;')
    let mesh
    batches.push({
      build() {
        mesh = new THREE.InstancedMesh(geo, mat, list.length); mesh.frustumCulled = false; mesh.renderOrder = flat ? -1 : 1
        const m = new THREE.Matrix4(), c = new THREE.Color()
        list.forEach((g, i) => { mesh.setMatrixAt(i, m.makeScale(0, 0, 0)); mesh.setColorAt(i, c.setScalar(0)) })
        scene.add(mesh)
      },
      sync() {
        const m = mesh.instanceMatrix.array, c = mesh.instanceColor.array
        let moved = false
        for (let i = 0; i < list.length; i++) {
          const g = list[i], o = g.visible ? g.material.opacity : 0
          if (o === g.was) continue
          g.was = o; moved = true
          const s = o > .002 ? size : 0, k = i * 16 // scale 0 = not drawn at all
          m[k] = m[k + 5] = m[k + 10] = s; m[k + 12] = g.x; m[k + 13] = g.y; m[k + 14] = g.z; m[k + 15] = 1
          c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = o
        }
        if (moved) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      },
    })
    return (x, y, z, opacity) => { const g = { x, y, z, visible: true, material: { opacity }, was: -1 }; list.push(g); return g }
  }
  return {
    batch,
    // call once every glow is placed
    build() { batches.forEach(b => b.build()); const before = scene.onBeforeRender; scene.onBeforeRender = (...a) => { before.apply(scene, a); batches.forEach(b => b.sync()) } },
  }
}
