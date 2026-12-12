(() => {
  window.CABIN_CONFIG = Object.freeze({
    worldLength: 5600,
    journeyLength: 10400,
    startX: 120,
    forest: Object.freeze({
      tileWidth: 1500,
      owlX: 1580,
      cabinX: 3630,
      cabinWidth: 900,
      cabinHeight: 470,
      doorLocalX: 682,
      doorWidth: 78,
      doorHeight: 146,
      doorApproachOffset: 32,
      cabinChimneyOffsetX: 760,
      cabinChimneyOffsetY: 350,
    }),
    camera: Object.freeze({
      followAt: 0.37,
      easing: 4.2,
      zoom: 1.12,
    }),
    movement: Object.freeze({
      acceleration: 720,
      maxSpeed: 245,
      friction: 5.2,
      entryDuration: 1.2,
    }),
    effects: Object.freeze({
      desktopSnow: 250,
      mobileSnow: 120,
      smokeCap: 28,
      puffCap: 20,
      sparkCap: 90,
      branchClumpCap: 18,
      footprintCap: 90,
    }),
  });
})();
