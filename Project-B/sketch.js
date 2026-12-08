let diaryOpen = false;
let page = 0;
let flipping = false;
let flipProgress = 0;
let Imgs = [];
let flipSound;
let milkGame;

// A photo
class Photo {
  constructor(img, x, y, w, h, tape) {
    this.img = img;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.tape = tape;
  }

  display() {
    // Shadow
    noStroke();
    fill(100, 75, 48, 35);
    rect(this.x + 3, this.y + 3, this.w, this.h, 3);

    // Frame
    fill(255, 250, 235);
    stroke(155, 119, 78);
    strokeWeight(2);
    rect(this.x, this.y, this.w, this.h, 3);

    // Picture
    if (Imgs[this.img]) {
      image(Imgs[this.img], this.x + 5, this.y + 5, this.w - 10, this.h - 10);
    }

    // Washi tape
    if (this.tape) {
      noStroke();
      fill(240, 200, 120, 170);

      push();
      translate(this.x + 8, this.y + 2);
      rotate(-0.6);
      rect(-14, -5, 28, 10);
      pop();

      push();
      translate(this.x + this.w - 8, this.y + 2);
      rotate(0.6);
      rect(-14, -5, 28, 10);
      pop();
    }
  }
}

// A decoration PNG
class Deco {
  constructor(img, x, y, w, angle) {
    this.img = img;
    this.x = x;
    this.y = y;
    this.w = w;
    this.angle = angle;
  }

  display() {
    let img = Imgs[this.img];
    if (!img) return;

    push();
    translate(this.x, this.y);
    rotate(this.angle);
    imageMode(CENTER);
    image(img, 0, 0, this.w, (this.w * img.height) / img.width);
    pop();

    imageMode(CORNER);
  }
}

// A handwritten caption
class Caption {
  constructor(t, x, y) {
    this.t = t;
    this.x = x;
    this.y = y;
  }

  display() {
    noStroke();
    fill(0);
    textFont("Caveat");
    textSize(18);
    text(this.t, this.x, this.y);
  }
}

// One diary page
class DiaryPage {
  constructor(photos, decos, captions) {
    this.photos = photos;
    this.decos = decos;
    this.captions = captions;
  }

  display(side) {
    let px = side === -1 ? -245 : 0;
    let bx = side === -1 ? -235 : 10;

    // Paper
    fill(249, 241, 220);
    stroke(192, 164, 128);
    strokeWeight(1);
    rect(px, -145, 245, 290, 5);

    // Inner border
    noFill();
    stroke(218, 199, 169);
    rect(bx, -135, 225, 270, 3);

    for (let p of this.photos) p.display();
    for (let d of this.decos) d.display();
    for (let c of this.captions) c.display();
  }
}

// Two pages together
class Spread {
  constructor(left, right) {
    this.left = left;
    this.right = right;
  }
}

// MINI-GAME: POUR MILK
class MilkGame {
  constructor() {
    this.bottleX = 185;
    this.bottleY = 75;

    this.homeX = 185;
    this.homeY = 75;

    this.bowlX = 165;
    this.bowlY = 210;

    this.milkHeight = 5;
    this.dragging = false;
  }

  display() {
    push();

    // Position the game inside the right page
    translate(10, -135);
    scale(0.85);
    rectMode(CENTER);

    // Draw the Ul Boov pastry tower
    drawPastryTower(65, 220);

    // Draw the bowl
    drawBowl(this.bowlX, this.bowlY, this.milkHeight);

    // Check if bottle is near the bowl
    let d = dist(this.bottleX, this.bottleY, this.bowlX + 55, this.bowlY - 75);

    let pouring = false;
    let tilt = 0;

    if (this.dragging && d < 80) {
      tilt = -0.8;
      pouring = true;

      // Fill the bowl
      if (this.milkHeight < 30) {
        this.milkHeight += 0.15;
      }
    }

    // Draw milk stream
    if (pouring && this.milkHeight < 30) {
      stroke(255);
      strokeWeight(6);
      line(this.bottleX - 35, this.bottleY - 50, this.bowlX, this.bowlY - 10);
    }

    // Draw bottle
    drawBottle(this.bottleX, this.bottleY, tilt);
  }

  mousePressed() {
    let x = mouseX - width / 2 - 10;
    let y = mouseY - height / 2 + 135;

    // Check if bottle was clicked
    if (dist(x, y, this.bottleX, this.bottleY) < 75) {
      this.dragging = true;
      return true;
    }

    return false;
  }

  mouseDragged() {
    if (this.dragging) {
      this.bottleX = mouseX - width / 2 - 10;
      this.bottleY = mouseY - height / 2 + 135;
    }
  }

  mouseReleased() {
    this.dragging = false;

    // Return bottle to starting position
    this.bottleX = this.homeX;
    this.bottleY = this.homeY;
  }

  reset() {
    this.milkHeight = 5;
  }
}

// Draw Ul Boov pastry tower
function drawPastryTower(x, y) {
  // Orange platter base
  fill(235, 120, 90);
  stroke(120, 60, 40);
  strokeWeight(1.5);
  rect(x, y + 20, 150, 35, 5);

  // Stack 6 layers of cookies
  fill(200, 145, 85);

  for (let i = 0; i < 6; i++) {
    let rowY = y - i * 20;

    rect(x - 45, rowY, 65, 18, 8);
    rect(x, rowY, 65, 18, 8);
    rect(x + 45, rowY, 65, 18, 8);
  }

  // White dairy curds (Aaruul) on top
  fill(248, 240, 225);
  rect(x - 30, y - 120, 55, 16, 4);
  rect(x + 30, y - 120, 55, 16, 4);
  ellipse(x, y - 135, 60, 20);
}

// Draw bowl
function drawBowl(x, y, milkHeight) {
  // Coral bowl bottom
  fill(235, 120, 90);
  stroke(120, 60, 40);
  strokeWeight(1.5);
  arc(x, y - 15, 110, 80, 0, PI);

  // Top opening
  fill(210, 95, 70);
  ellipse(x, y - 15, 110, 30);

  // Milk inside the bowl
  fill(255);
  noStroke();
  ellipse(x, y - 15, 60 + milkHeight * 1.4, milkHeight);
}

// Draw bottle
function drawBottle(x, y, angle) {
  push();
  translate(x, y);
  rotate(angle);

  // Handle
  noFill();
  stroke(140, 90, 50);
  strokeWeight(5);
  arc(28, 0, 35, 50, -HALF_PI, HALF_PI);

  // Bottle body
  fill(145, 92, 50);
  stroke(95, 58, 32);
  strokeWeight(1.5);
  rect(0, 0, 60, 140, 10);

  // Spout
  rect(-20, -78, 18, 20, 3);

  // Gold decorative bands
  fill(205, 165, 100);
  rect(0, -45, 62, 8);
  rect(0, 0, 62, 8);
  rect(0, 45, 62, 8);

  pop();
}


let spreads = [
  // SPREAD 1
  new Spread(
    new DiaryPage(
      [new Photo(0, -200, -90, 160, 150, true)],
      [new Deco(7, -45, -95, 50, 0.3)],
      [
        new Caption("Scenery of countryside in Mongolia,", -120, 88),
        new Caption("22.07.2024", -120, 108),
      ]
    ),

    new DiaryPage(
      [
        new Photo(1, 40, -90, 160, 100, true),
        new Photo(10, 40, 35, 160, 95, false),
      ],
      [],
      [new Caption("Mongolian Traditional Ger,", 120, 24)]
    )
  ),

  // SPREAD 2: Mongolian Lunar New Year
  new Spread(
    new DiaryPage(
      [new Photo(11, -200, -95, 160, 130, true)],

      [new Deco(6, -200, 45, 55, -0.3)],

      [new Caption("Mongolian Lunar New Year", -120, 80)]
    ),

    // Right page: Milk-pouring mini-game
    new DiaryPage([], [], [])
  ),

  // SPREAD 3
  new Spread(
    new DiaryPage(
      [new Photo(2, -190, -75, 140, 150, true)],

      [new Deco(9, -55, -80, 65, 0.2), new Deco(6, -190, 45, 55, -0.3)],

      [new Caption("Graduation Day 2026.05.28", -130, 105)]
    ),

    new DiaryPage(
      [new Photo(3, 40, -60, 160, 130, true)],
      [],
      [new Caption("At the park with my close friends", 120, 100)]
    )
  ),
];

// SETUP
async function setup() {
  createCanvas(700, 500);
  rectMode(CORNER);
  textAlign(CENTER);
  textFont("Caveat");

  // Create the mini-game
  milkGame = new MilkGame();

  let promises = [];

  for (let i = 0; i <= 11; i++) {
    let filename = "assets/image" + i + ".png";
    promises.push(loadImage(filename));
  }

  let soundPromise = loadSound("assets/flip.mp3");

  Imgs = await Promise.all(promises);
  flipSound = await soundPromise;
}

// DRAW
function draw() {
  background(235, 225, 207);

  push();
  translate(width / 2, height / 2);

  if (!diaryOpen) {
    drawCover();
  } else {
    drawOpenDiary();
  }

  pop();

  if (flipping) {
    flipProgress += 6;

    if (flipProgress >= 180) {
      flipProgress = 0;
      flipping = false;
      page = (page + 1) % spreads.length;
    }
  }
}

// DIARY COVER
function drawCover() {
  noStroke();

  // Diary shadow
  fill(80, 55, 35, 45);
  rect(-125, -128, 270, 305, 12);

  // Main brown leather cover
  fill(101, 62, 39);
  rect(-135, -145, 270, 300, 12);

  // Spine
  fill(67, 39, 26);
  rect(-135, -145, 30, 300, 5);

  // Inner cover
  fill(135, 91, 58);
  rect(-110, -135, 245, 280, 7);

  // Inner page-like surface
  fill(105, 65, 42);
  rect(-103, -128, 231, 266, 5);

  // Decorative border
  noFill();
  stroke(207, 165, 105);
  strokeWeight(1.5);
  rect(-120, -130, 240, 270, 7);

  // Small decorative corners
  stroke(218, 177, 112);
  strokeWeight(2);

  line(-110, -120, -95, -120);
  line(-110, -120, -110, -105);

  line(110, -120, 95, -120);
  line(110, -120, 110, -105);

  line(-110, 130, -95, 130);
  line(-110, 130, -110, 115);

  line(110, 130, 95, 130);
  line(110, 130, 110, 115);

  // Title
  noStroke();
  fill(245, 221, 182);
  textFont("Caveat");
  textSize(43);
  text("Anu's Archive", 0, -20);

  // Decorative line
  stroke(218, 177, 112);
  strokeWeight(1);
  line(-65, 5, 65, 5);

  // Heart
  noStroke();
  fill(235, 190, 145);
  textSize(42);
  text("♡", 0, 60);

  // Small stars
  textSize(17);
  text("✧", -75, 65);
  text("✧", 75, 65);

  // Bottom caption
  textSize(19);
  fill(226, 194, 153);
  text("a collection of memories", 0, 105);
}

// OPEN DIARY
function drawOpenDiary() {
  let next = (page + 1) % spreads.length;

  // Current left page
  spreads[page].left.display(-1);

  // Right page
  if (flipping) {
    spreads[next].right.display(1);
  } else {
    spreads[page].right.display(1);
  }

  // Display mini-game on Spread 2
  if (page === 1 && !flipping) {
    milkGame.display();
  }

  drawSpine();

  // Page turning animation
  if (flipping) {
    let w = abs(cos(radians(flipProgress)));

    push();
    scale(w, 1);

    if (flipProgress < 90) {
      spreads[page].right.display(1);
    } else {
      spreads[next].left.display(-1);
    }

    pop();

    drawSpine();
  }
}

// DIARY SPINE
function drawSpine() {
  stroke(153, 119, 82);
  strokeWeight(2);
  line(0, -145, 0, 145);

  stroke(193, 157, 115);
  strokeWeight(1);

  for (let y = -125; y <= 125; y += 20) {
    line(-3, y, 3, y);
  }
}

// MOUSE PRESSED
function mousePressed() {
  if (!diaryOpen) {
    if (mouseX > 210 && mouseX < 490 && mouseY > 100 && mouseY < 410) {
      diaryOpen = true;
    }
  } else if (!flipping) {
    // Check if bottle was clicked
    if (page === 1 && milkGame.mousePressed()) {
      return;
    }

    // Turn page
    flipping = true;
    flipProgress = 0;

    if (flipSound) {
      flipSound.play();
    }
  }
}

// DRAG BOTTLE
function mouseDragged() {
  if (diaryOpen && page === 1 && !flipping) {
    milkGame.mouseDragged();
  }
}

// RELEASE BOTTLE
function mouseReleased() {
  if (diaryOpen && page === 1) {
    milkGame.mouseReleased();
  }
}

// KEYBOARD
function keyPressed() {
  // Close diary
  if (key === "c" || key === "C") {
    diaryOpen = false;
    page = 0;
    flipping = false;
  }

  
}
