/* The planet seen from space, for choosing where to fly. It is the same planet you arrive at (see flight.js).
   Drag to turn it. Every place is a pin, and the ones you have made green show it. */
class Globe {
  constructor(flight, root) {
    Object.assign(this, { flight, root, yaw: 0, pitch: 0, to: [0, 0], pins: [], v: new THREE.Vector3(), q: new THREE.Vector3() });
    this.turn = new THREE.Matrix4();
    let drag = null;
    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, #spot')) return;
      root.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY];
    });
    root.addEventListener('pointermove', (e) => {
      if (!drag) return;
      this.to[0] += (e.clientX - drag[0]) * 0.006;
      this.to[1] = clamp(this.to[1] + (e.clientY - drag[1]) * 0.006, -1.1, 1.1);
      drag = [e.clientX, e.clientY];
    });
    for (const t of ['pointerup', 'pointercancel']) root.addEventListener(t, () => (drag = null));
  }
  // places: [{ id, at: [latitude, longitude], pin: its button }]
  open(places) {
    this.pins = places.map((p) => ({ ...p, dir: Globe.toward(p.at) }));
  }
  face(id, now) {
    const [lat, lon] = this.pins.find((p) => p.id === id).at;
    this.to = [(-lon * 0.55 * Math.PI) / 180, (lat * 0.6 * Math.PI) / 180]; // not quite in the middle, so the others stay in sight
    if (now) [this.yaw, this.pitch] = this.to;
  }
  // Puts the planet in the picture: r is its size as a share of half the height, x and y where it stands, -1 to 1
  pose(cam, r, x, y) {
    const { planet, air, stars, neighbour } = this.flight,
      far = 1300,
      k = Math.tan((cam.fov * Math.PI) / 360) * far,
      size = (k * r) / Globe.R;
    U.uSunDir.value.set(-0.5, 0.42, 0.76).normalize();
    cam.position.set(0, 0, 0);
    cam.rotation.set(0, 0, 0);
    cam.updateMatrixWorld();
    stars.position.copy(cam.position);
    neighbour.visible = false;
    for (const m of [planet, air]) {
      m.position.set(x * k * cam.aspect, y * k, -far);
      m.scale.setScalar(size);
    }
    planet.rotation.set(this.pitch, this.yaw, 0);
    planet.updateMatrixWorld();
    this.flight.turn.setFromMatrix4(this.turn.makeRotationFromEuler(planet.rotation));
    this.size = size;
  }
  draw(dt, cam, clock, still) {
    const { flight, v, q } = this,
      w = innerWidth,
      h = innerHeight,
      tall = w <= 760 && h > w,
      e = still ? 1 : 1 - Math.exp(-dt * 5);
    this.yaw += (this.to[0] + (still ? 0 : Math.sin(clock * 0.16) * 0.05) - this.yaw) * e;
    this.pitch += (this.to[1] - this.pitch) * e;
    // The planet takes the room the words leave: beside the card, or above it
    const card = this.root.querySelector('#spot').getBoundingClientRect(),
      top = tall ? 116 : 26,
      left = tall ? 0 : w * 0.1,
      room = tall ? [w, card.top - top] : [card.left - left, h - top * 2],
      r = Math.min(room[0] / 2 - 16, room[1] / 2 - 8);
    this.pose(cam, r / (h / 2), (left * 2 + room[0]) / w - 1, 1 - (top + room[1] / 2) / (h / 2));
    for (const p of this.pins) {
      v.copy(p.dir).applyQuaternion(flight.planet.quaternion);
      const facing = v.dot(q.copy(flight.planet.position).multiplyScalar(-1).normalize());
      v.multiplyScalar(Globe.R * this.size)
        .add(flight.planet.position)
        .project(cam);
      p.pin.style.transform = `translate(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px)`;
      p.pin.classList.toggle('behind', facing < 0.3);
    }
  }
}
Globe.R = 420; // as built in flight.js
Globe.toward = ([lat, lon]) => {
  const a = (lat * Math.PI) / 180,
    b = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b));
};
