import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createTerrazzoTexture(repeatX = 4, repeatY = 4) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile seams
  ctx.strokeStyle = 'rgba(130, 122, 108, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);

  // Soft terrazzo flecks in pastel muted tones
  const flecks = ['#ddd5c7', '#cdd6ce', '#d8d2e0', '#e8d7cd', '#d5e0e6', '#ffffff'];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 240; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const s = 2 + rand() * 6;
    ctx.fillStyle = flecks[Math.floor(rand() * flecks.length)];
    ctx.globalAlpha = 0.45 + rand() * 0.35;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + s, y + rand() * s * 0.8);
    ctx.lineTo(x + rand() * s * 0.4, y + s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export function createWoodTexture(base = '#dec9b0', grain = '#ceb69a', repeatX = 2, repeatY = 2) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 64; i++) {
    const y = i * 8;
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.16 + ((i * 19) % 10) * 0.02;
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(160, y + ((i % 2) * 6 - 3), 340, y - ((i % 3) * 4 - 4), 512, y);
    ctx.stroke();
  }
  // Plank seams
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#9b8265';
  ctx.lineWidth = 2;
  for (let p = 1; p < 4; p++) {
    ctx.beginPath();
    ctx.moveTo(0, p * 128);
    ctx.lineTo(512, p * 128);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export function createDoorSignTexture(label, subtitle, accent) {
  const { canvas, ctx } = makeCanvas(768, 220);
  ctx.fillStyle = '#fcfaf6';
  roundRect(ctx, 8, 8, 752, 204, 24);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  roundRect(ctx, 14, 14, 740, 192, 20);
  ctx.stroke();

  // Left pastel pill bar
  ctx.fillStyle = accent;
  roundRect(ctx, 42, 54, 14, 112, 7);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2d3230';
  ctx.font = '600 58px Georgia, serif';
  ctx.fillText(label, 84, 92);

  ctx.fillStyle = '#6c746f';
  ctx.font = '500 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle.toUpperCase(), 86, 152);

  return finalizeTexture(canvas);
}

export function createSkillBoardTexture(skill) {
  const { canvas, ctx } = makeCanvas(1024, 680);

  // Clean warm white board base
  ctx.fillStyle = '#fcfaf6';
  ctx.fillRect(0, 0, 1024, 680);

  // Top soft pastel accent band
  ctx.fillStyle = skill.tint;
  ctx.fillRect(0, 0, 1024, 156);

  // Hairline divider
  ctx.fillStyle = 'rgba(45, 50, 48, 0.08)';
  ctx.fillRect(0, 156, 1024, 3);

  // Category tag
  ctx.fillStyle = '#5a625e';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(skill.category.toUpperCase(), 64, 74);

  // Level badge
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 760, 42, 200, 54, 27);
  ctx.fill();
  ctx.strokeStyle = skill.color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#2d3230';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(skill.level, 860, 77);

  // Skill Name (auto-fit font size for long names like Object-Oriented Programming)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2d3230';
  const titleFont = skill.name.length > 20 ? 54 : 74;
  ctx.font = `500 ${titleFont}px Georgia, serif`;
  ctx.fillText(skill.name, 64, skill.name.length > 20 ? 250 : 258);

  // Subtitle
  ctx.fillStyle = '#606863';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(skill.subtitle, 64, 326);

  // Progress bar label
  ctx.fillStyle = '#757d78';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('PROFICIENCY', 64, 412);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#2d3230';
  ctx.fillText(`${skill.percent}%`, 960, 412);

  // Bar track
  ctx.fillStyle = '#ebe6dc';
  roundRect(ctx, 64, 434, 896, 28, 14);
  ctx.fill();

  // Bar fill
  ctx.fillStyle = skill.color;
  roundRect(ctx, 64, 434, (896 * skill.percent) / 100, 28, 14);
  ctx.fill();

  // Topic chips row
  ctx.textAlign = 'left';
  let chipX = 64;
  const chipY = 516;
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  skill.topics.slice(0, 4).forEach((topic) => {
    const w = ctx.measureText(topic).width + 44;
    if (chipX + w > 960) return;
    ctx.fillStyle = skill.tint;
    roundRect(ctx, chipX, chipY, w, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#2d3230';
    ctx.fillText(topic, chipX + 22, chipY + 34);
    chipX += w + 14;
  });

  // Footer prompt
  ctx.fillStyle = '#8b928d';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Click board to inspect details →', 64, 626);

  // Inner subtle border
  ctx.strokeStyle = 'rgba(98, 92, 82, 0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 1020, 676);

  return finalizeTexture(canvas);
}

export function createProjectScreenTexture(project) {
  const { canvas, ctx } = makeCanvas(960, 560);

  // Crisp light software UI background
  ctx.fillStyle = '#fcfaf6';
  ctx.fillRect(0, 0, 960, 560);

  // Window chrome bar
  ctx.fillStyle = project.accentSoft;
  ctx.fillRect(0, 0, 960, 58);

  ['#d8a496', '#dfd095', '#9ab49e'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(36 + i * 26, 29, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#4e5652';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(project.screenLabel.toUpperCase(), 132, 36);

  // Main sidebar mock
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(0, 58, 220, 502);
  ctx.fillStyle = project.accent;
  roundRect(ctx, 28, 96, 164, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Overview', 48, 124);

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#ddd6ca';
    roundRect(ctx, 28, 162 + i * 44, 140 - (i % 2) * 26, 16, 8);
    ctx.fill();
  }

  // Content area title
  ctx.fillStyle = '#2d3230';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText(project.shortTitle, 260, 122);

  // Mini stat cards
  const metrics = ['Active', 'Stack', 'Status'];
  const vals = ['100%', `${project.technologies.length} Tech`, 'Live Ready'];
  metrics.forEach((m, i) => {
    const cx = 260 + i * 224;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, cx, 156, 206, 100, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(98, 92, 82, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#808782';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(m.toUpperCase(), cx + 20, 192);
    ctx.fillStyle = '#2d3230';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(vals[i], cx + 20, 232);
  });

  // Table rows
  project.screenRows.forEach((row, i) => {
    const ry = 290 + i * 74;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 260, ry, 654, 58, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(98, 92, 82, 0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = project.accent;
    ctx.beginPath();
    ctx.arc(290, ry + 29, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d3230';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row, 314, ry + 36);

    ctx.fillStyle = project.accentSoft;
    roundRect(ctx, 796, ry + 15, 96, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#38403c';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText('VIEW', 826, ry + 35);
  });

  return finalizeTexture(canvas);
}

export function createProjectPlacardTexture(project) {
  const { canvas, ctx } = makeCanvas(720, 230);
  ctx.fillStyle = 'rgba(252, 250, 246, 0.96)';
  roundRect(ctx, 8, 8, 704, 214, 22);
  ctx.fill();

  ctx.strokeStyle = project.accent;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = project.accentSoft;
  roundRect(ctx, 34, 34, 72, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#2d3230';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(project.index, 70, 62);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#757d78';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO INSPECT PROJECT', 124, 61);

  ctx.fillStyle = '#2d3230';
  ctx.font = '500 38px Georgia, serif';
  ctx.fillText(project.title.length > 26 ? project.shortTitle : project.title, 34, 130);

  ctx.fillStyle = '#606863';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(project.technologies.slice(0, 4).join('  ·  '), 34, 182);

  return finalizeTexture(canvas);
}

export function createAboutWallTexture(profile) {
  const { canvas, ctx } = makeCanvas(1024, 720);
  ctx.fillStyle = '#fcfaf6';
  ctx.fillRect(0, 0, 1024, 720);

  ctx.fillStyle = '#e6e1ee';
  ctx.fillRect(0, 0, 1024, 210);

  // Minimalist monogram circle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(138, 128, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9186a8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#2d3230';
  ctx.textAlign = 'center';
  ctx.font = '500 56px Georgia, serif';
  ctx.fillText('DS', 138, 148);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#6d6480';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('ABOUT THE DEVELOPER', 240, 88);
  ctx.fillStyle = '#2d3230';
  ctx.font = '500 62px Georgia, serif';
  ctx.fillText(profile.fullName, 240, 154);

  // Info blocks
  const items = [
    ['ROLE', profile.role],
    ['EDUCATION', profile.education],
    ['COLLEGE', profile.college],
    ['GRADUATION YEAR', profile.graduationYear],
  ];

  items.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 68 + col * 462;
    const y = 266 + row * 158;

    ctx.fillStyle = '#f5f2ec';
    roundRect(ctx, x, y, 426, 126, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(145, 134, 168, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#7b7688';
    ctx.font = '600 19px "JetBrains Mono", monospace';
    ctx.fillText(label, x + 28, y + 46);

    ctx.fillStyle = '#2d3230';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(val, x + 28, y + 90);
  });

  // Footer note
  ctx.fillStyle = '#6e7671';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('“Crafting calm, reliable full-stack software with Java & React.”', 512, 646);

  ctx.strokeStyle = 'rgba(98, 92, 82, 0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 1020, 716);

  return finalizeTexture(canvas);
}

export function createDiplomaTexture() {
  const { canvas, ctx } = makeCanvas(560, 400);
  ctx.fillStyle = '#fdfbf6';
  ctx.fillRect(0, 0, 560, 400);
  ctx.strokeStyle = '#b49e72';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 520, 360);
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 488, 328);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9a8356';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('ACADEMIC PROFILE', 280, 102);
  ctx.fillStyle = '#2d3230';
  ctx.font = '500 34px Georgia, serif';
  ctx.fillText('B.E. Computer Science', 280, 168);
  ctx.fillStyle = '#5e6661';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ABC Institute of Technology', 280, 224);
  ctx.fillStyle = '#9186a8';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('CLASS OF 2026', 280, 294);
  return finalizeTexture(canvas);
}

export function createContactBoardTexture(profile) {
  const { canvas, ctx } = makeCanvas(1024, 660);
  ctx.fillStyle = '#fcfaf6';
  ctx.fillRect(0, 0, 1024, 660);

  ctx.fillStyle = '#f3e1d7';
  ctx.fillRect(0, 0, 1024, 152);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8b6452';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('CONSERVATORY  ·  CONNECT', 64, 64);

  ctx.fillStyle = '#2d3230';
  ctx.font = '500 58px Georgia, serif';
  ctx.fillText('Let’s Build Together', 64, 124);

  const rows = [
    ['EMAIL', profile.email],
    ['LINKEDIN', profile.linkedinLabel],
    ['GITHUB', profile.githubLabel],
  ];

  rows.forEach(([lbl, val], i) => {
    const y = 212 + i * 130;
    ctx.fillStyle = '#f7f3ec';
    roundRect(ctx, 64, y, 896, 102, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 150, 126, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#c9967e';
    ctx.beginPath();
    ctx.arc(110, y + 51, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7e7570';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(lbl, 148, y + 38);

    ctx.fillStyle = '#2d3230';
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(val, 148, y + 76);
  });

  ctx.fillStyle = '#7e8480';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Open to Java Full Stack Developer roles & internships', 64, 616);

  return finalizeTexture(canvas);
}

export function createSkyGradientTexture() {
  const { canvas, ctx } = makeCanvas(32, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#d8e6ef'); // misty serene blue zenith
  grad.addColorStop(0.45, '#ebf0f1'); // airy pale haze
  grad.addColorStop(0.75, '#f6f2ea'); // warm ivory horizon
  grad.addColorStop(1, '#ede8de'); // soft lower mist
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  return finalizeTexture(canvas);
}
