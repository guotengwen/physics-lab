// =========================================================
// 物理可视化平台 v0.4
// 说明：这是教学可视化，不追求完整真实宇宙模拟。
// 真实物理量用于显示和产生相对影响，Canvas 画面使用教学缩放值。
// =========================================================

// ---------- 通用工具 ----------

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatNumber(value, digits) {
  return Number(value).toLocaleString("zh-CN", {
    maximumFractionDigits: digits
  });
}

function formatScientific(value) {
  return Number(value).toExponential(3);
}

function drawStarField(ctx, canvas, count) {
  ctx.fillStyle = "#050914";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < count; i++) {
    const x = (i * 137 + 29) % canvas.width;
    const y = (i * 73 + 47) % canvas.height;
    const radius = (i % 3) + 0.8;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = i % 7 === 0 ? "#ffd166" : "#d6deeb";
    ctx.fill();
  }
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
  ctx.closePath();
}

function drawGlassPanel(ctx, x, y, width, height, title) {
  ctx.save();
  drawRoundedRect(ctx, x, y, width, height, 14);
  ctx.fillStyle = "rgba(8, 15, 31, 0.82)";
  ctx.fill();
  ctx.strokeStyle = "rgba(79, 184, 255, 0.34)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#f5f7fb";
  ctx.font = "bold 16px Microsoft YaHei";
  ctx.textAlign = "left";
  ctx.fillText(title, x + 16, y + 28);
  ctx.restore();
}

function drawPanelRows(ctx, x, y, rows) {
  ctx.save();
  ctx.textAlign = "left";

  rows.forEach((row, index) => {
    const rowY = y + index * 26;
    ctx.fillStyle = "#aebbd0";
    ctx.font = "13px Microsoft YaHei";
    ctx.fillText(row.label, x, rowY);

    ctx.fillStyle = row.color || "#ffd166";
    ctx.font = "bold 14px Microsoft YaHei";
    ctx.fillText(row.value, x + 82, rowY);
  });

  ctx.restore();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split("");
  let line = "";
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i];
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && line !== "") {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  ctx.fillText(line, x, currentY);
}

// =========================================================
// 常数一：光速 c 与狭义相对论可视化
// =========================================================

const STANDARD_LIGHT_SPEED = 299792458;

const lightSpeedSlider = document.getElementById("lightSpeedSlider");
const lightSpeedMultiplierText = document.getElementById("lightSpeedMultiplierText");
const currentLightSpeedText = document.getElementById("currentLightSpeedText");
const spaceshipSpeedSlider = document.getElementById("spaceshipSpeedSlider");
const spaceshipSpeedText = document.getElementById("spaceshipSpeedText");
const betaText = document.getElementById("betaText");
const gammaText = document.getElementById("gammaText");
const earthTimeText = document.getElementById("earthTimeText");
const shipTimeText = document.getElementById("shipTimeText");
const lengthText = document.getElementById("lengthText");
const stageBetaText = document.getElementById("stageBetaText");
const stageGammaText = document.getElementById("stageGammaText");
const stageLengthText = document.getElementById("stageLengthText");
const relativityWarning = document.getElementById("relativityWarning");
const lightSpeedFormulaText = document.getElementById("lightSpeedFormulaText");
const betaFormulaText = document.getElementById("betaFormulaText");
const gammaFormulaText = document.getElementById("gammaFormulaText");
const lengthFormulaText = document.getElementById("lengthFormulaText");

const relativityCanvas = document.getElementById("relativityCanvas");
const relativityCtx = relativityCanvas.getContext("2d");

let lightSpeedMultiplier = Number(lightSpeedSlider.value);
let currentLightSpeed = STANDARD_LIGHT_SPEED * lightSpeedMultiplier;
let spaceshipSpeed = Number(spaceshipSpeedSlider.value);
let beta = spaceshipSpeed / currentLightSpeed;
let gamma = 1;
let isRelativityFormulaValid = true;
let earthTime = 0;
let shipTime = 0;

function updateRelativityValues() {
  lightSpeedMultiplier = Number(lightSpeedSlider.value);
  currentLightSpeed = STANDARD_LIGHT_SPEED * lightSpeedMultiplier;
  spaceshipSpeed = Number(spaceshipSpeedSlider.value);
  beta = spaceshipSpeed / currentLightSpeed;
  isRelativityFormulaValid = spaceshipSpeed < currentLightSpeed;

  if (isRelativityFormulaValid) {
    gamma = 1 / Math.sqrt(1 - beta * beta);
  } else {
    gamma = Infinity;
  }

  const lengthPercent = isRelativityFormulaValid ? 100 / gamma : 0;
  const gammaValueText = isRelativityFormulaValid ? gamma.toFixed(2) : "不适用";
  const shipTimeValueText = isRelativityFormulaValid ? `${shipTime.toFixed(2)} s` : "不适用";
  const lengthValueText = isRelativityFormulaValid ? `${lengthPercent.toFixed(2)}%` : "不适用";

  lightSpeedMultiplierText.textContent = `${lightSpeedMultiplier.toFixed(1)} 倍`;
  currentLightSpeedText.textContent = `${formatNumber(currentLightSpeed, 0)} m/s`;
  spaceshipSpeedText.textContent = `${formatNumber(spaceshipSpeed / 1000, 0)} km/s`;

  betaText.textContent = beta.toFixed(3);
  gammaText.textContent = gammaValueText;
  earthTimeText.textContent = `${earthTime.toFixed(2)} s`;
  shipTimeText.textContent = shipTimeValueText;
  lengthText.textContent = lengthValueText;

  stageBetaText.textContent = beta.toFixed(3);
  stageGammaText.textContent = gammaValueText;
  stageLengthText.textContent = lengthValueText;

  relativityWarning.classList.toggle("hidden", isRelativityFormulaValid);

  lightSpeedFormulaText.innerHTML = `<code>currentLightSpeed = 299792458 * ${lightSpeedMultiplier.toFixed(1)} = ${formatNumber(currentLightSpeed, 0)} m/s</code>`;
  betaFormulaText.innerHTML = `<code>beta = ${formatNumber(spaceshipSpeed, 0)} / ${formatNumber(currentLightSpeed, 0)} = ${beta.toFixed(3)}</code>`;

  if (isRelativityFormulaValid) {
    gammaFormulaText.innerHTML = `<code>gamma = 1 / Math.sqrt(1 - ${beta.toFixed(3)}²) = ${gamma.toFixed(2)}</code>`;
    lengthFormulaText.innerHTML = `<code>飞船长度比例 = 1 / ${gamma.toFixed(2)} = ${lengthPercent.toFixed(2)}%</code>`;
  } else {
    gammaFormulaText.innerHTML = "<code>因为 spaceshipSpeed >= currentLightSpeed，gamma 公式不再适用</code>";
    lengthFormulaText.innerHTML = "<code>飞船长度比例：不适用</code>";
  }
}

lightSpeedSlider.addEventListener("input", updateRelativityValues);
spaceshipSpeedSlider.addEventListener("input", updateRelativityValues);

function drawClock(ctx, x, y, radius, time, title, color, invalidText) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  const angle = time * Math.PI * 1.25 - Math.PI / 2;
  const handLength = radius * 0.72;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle) * handLength, y + Math.sin(angle) * handLength);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#f5f7fb";
  ctx.font = "18px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText(title, x, y + radius + 30);

  ctx.fillStyle = invalidText ? "#ffb3b3" : "#aebbd0";
  ctx.font = "15px Microsoft YaHei";
  ctx.fillText(invalidText || `${time.toFixed(2)} s`, x, y + radius + 52);

  ctx.restore();
}

function drawSpaceship(ctx, centerX, centerY, originalLength, height) {
  const visualGamma = isRelativityFormulaValid ? gamma : 20;
  const contractedLength = clamp(originalLength / visualGamma, 58, originalLength);
  const shipHeight = height + 18;
  const x = centerX - contractedLength / 2;
  const y = centerY - shipHeight / 2;
  const visualBeta = clamp(beta, 0, 1.2);
  const noseLength = clamp(contractedLength * 0.18, 18, 52);
  const tailLength = clamp(contractedLength * 0.12, 14, 38);
  const bodyStartX = x + tailLength;
  const bodyEndX = x + contractedLength - noseLength;

  ctx.save();
  ctx.shadowColor = "rgba(79, 184, 255, 0.28)";
  ctx.shadowBlur = 22;

  ctx.strokeStyle = "#ffd166";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - originalLength / 2, centerY + 70);
  ctx.lineTo(centerX + originalLength / 2, centerY + 70);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#ffd166";
  ctx.font = "14px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText("黄色虚线：低速时的飞船原长度", centerX, centerY + 98);

  const flameLength = 45 + visualBeta * 55;
  const flameGradient = ctx.createLinearGradient(x - flameLength, centerY, x + 8, centerY);
  flameGradient.addColorStop(0, "rgba(79, 184, 255, 0)");
  flameGradient.addColorStop(0.42, "rgba(255, 209, 102, 0.72)");
  flameGradient.addColorStop(1, "rgba(255, 138, 61, 0.95)");

  ctx.beginPath();
  ctx.moveTo(bodyStartX, centerY - shipHeight * 0.24);
  ctx.lineTo(x - flameLength, centerY);
  ctx.lineTo(bodyStartX, centerY + shipHeight * 0.24);
  ctx.closePath();
  ctx.fillStyle = flameGradient;
  ctx.fill();

  ctx.shadowBlur = 16;

  const bodyGradient = ctx.createLinearGradient(x, y, x, y + shipHeight);
  bodyGradient.addColorStop(0, isRelativityFormulaValid ? "#bdefff" : "#ffb3b3");
  bodyGradient.addColorStop(0.48, isRelativityFormulaValid ? "#4fb8ff" : "#ff6b6b");
  bodyGradient.addColorStop(1, isRelativityFormulaValid ? "#1467b1" : "#a33145");

  ctx.beginPath();
  ctx.moveTo(bodyStartX, centerY - shipHeight * 0.36);
  ctx.quadraticCurveTo(centerX, y - 10, bodyEndX, centerY - shipHeight * 0.28);
  ctx.quadraticCurveTo(x + contractedLength + noseLength * 0.15, centerY, bodyEndX, centerY + shipHeight * 0.28);
  ctx.quadraticCurveTo(centerX, y + shipHeight + 10, bodyStartX, centerY + shipHeight * 0.36);
  ctx.quadraticCurveTo(x + 4, centerY, bodyStartX, centerY - shipHeight * 0.36);
  ctx.closePath();
  ctx.fillStyle = bodyGradient;
  ctx.fill();
  ctx.strokeStyle = "rgba(214, 222, 235, 0.9)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.shadowBlur = 0;

  const wingGradient = ctx.createLinearGradient(centerX, centerY - 70, centerX, centerY + 70);
  wingGradient.addColorStop(0, "#dbeafe");
  wingGradient.addColorStop(1, "#2563eb");

  ctx.beginPath();
  ctx.moveTo(centerX - contractedLength * 0.12, centerY + shipHeight * 0.25);
  ctx.lineTo(centerX + contractedLength * 0.08, centerY + shipHeight * 0.25);
  ctx.lineTo(centerX - contractedLength * 0.16, centerY + shipHeight * 0.78);
  ctx.closePath();
  ctx.fillStyle = wingGradient;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(centerX - contractedLength * 0.12, centerY - shipHeight * 0.25);
  ctx.lineTo(centerX + contractedLength * 0.08, centerY - shipHeight * 0.25);
  ctx.lineTo(centerX - contractedLength * 0.16, centerY - shipHeight * 0.78);
  ctx.closePath();
  ctx.fillStyle = wingGradient;
  ctx.fill();

  const cockpitX = bodyEndX - noseLength * 0.2;
  const cockpitGradient = ctx.createRadialGradient(cockpitX - 10, centerY - 8, 2, cockpitX, centerY, 28);
  cockpitGradient.addColorStop(0, "#ffffff");
  cockpitGradient.addColorStop(0.35, "#9be7ff");
  cockpitGradient.addColorStop(1, "#155e9f");

  ctx.beginPath();
  ctx.ellipse(cockpitX, centerY - 2, clamp(contractedLength * 0.08, 12, 30), 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = cockpitGradient;
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 247, 251, 0.88)";
  ctx.stroke();

  const windowCount = contractedLength > 150 ? 3 : 2;
  for (let i = 0; i < windowCount; i++) {
    const windowX = bodyStartX + contractedLength * (0.28 + i * 0.12);
    ctx.beginPath();
    ctx.arc(windowX, centerY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#06101f";
    ctx.fill();
    ctx.strokeStyle = "#dbeafe";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(6, 16, 31, 0.78)";
  ctx.font = "bold 15px Microsoft YaHei";
  ctx.textAlign = "center";
  if (contractedLength > 110) {
    ctx.fillText("飞船", centerX, centerY + 5);
  }

  ctx.restore();
}

function drawRelativityExperiment() {
  drawStarField(relativityCtx, relativityCanvas, 95);

  const glow = relativityCtx.createRadialGradient(450, 330, 20, 450, 330, 390);
  glow.addColorStop(0, "rgba(79, 184, 255, 0.18)");
  glow.addColorStop(1, "rgba(79, 184, 255, 0)");
  relativityCtx.fillStyle = glow;
  relativityCtx.fillRect(0, 0, relativityCanvas.width, relativityCanvas.height);

  relativityCtx.fillStyle = "#f5f7fb";
  relativityCtx.font = "22px Microsoft YaHei";
  relativityCtx.textAlign = "center";
  relativityCtx.fillText("改变光速 c 后，v/c 决定相对论效应强弱", relativityCanvas.width / 2, 38);

  drawClock(relativityCtx, 190, 135, 55, earthTime, "地球时钟", "#35d07f", "");
  drawClock(
    relativityCtx,
    710,
    135,
    55,
    shipTime,
    "飞船时钟",
    "#4fb8ff",
    isRelativityFormulaValid ? "" : "公式不适用"
  );

  relativityCtx.fillStyle = isRelativityFormulaValid ? "#d6deeb" : "#ffb3b3";
  relativityCtx.font = "17px Microsoft YaHei";
  relativityCtx.fillText(
    `c = ${formatNumber(currentLightSpeed, 0)} m/s，v/c = ${beta.toFixed(3)}，γ = ${isRelativityFormulaValid ? gamma.toFixed(2) : "不适用"}`,
    relativityCanvas.width / 2,
    210
  );

  relativityCtx.fillStyle = "#f5f7fb";
  relativityCtx.font = "22px Microsoft YaHei";
  relativityCtx.fillText("长度收缩：v/c 越接近 1，飞船在运动方向上越短", relativityCanvas.width / 2, 262);

  drawSpaceship(relativityCtx, relativityCanvas.width / 2, 335, 360, 45);
}

// =========================================================
// 常数二：G 与自由落体
// =========================================================

const gSlider = document.getElementById("gSlider");
const orbitGSlider = document.getElementById("orbitGSlider");
const gMultiplierText = document.getElementById("gMultiplierText");
const orbitGMultiplierText = document.getElementById("orbitGMultiplierText");
const gravityAccelerationText = document.getElementById("gravityAccelerationText");
const ballHeightText = document.getElementById("ballHeightText");
const ballVelocityText = document.getElementById("ballVelocityText");
const fallStatusText = document.getElementById("fallStatusText");
const stageGravityAccelerationText = document.getElementById("stageGravityAccelerationText");
const stageBallHeightText = document.getElementById("stageBallHeightText");
const stageBallVelocityText = document.getElementById("stageBallVelocityText");
const gravityFormulaText = document.getElementById("gravityFormulaText");
const fallVelocityFormulaText = document.getElementById("fallVelocityFormulaText");
const fallHeightFormulaText = document.getElementById("fallHeightFormulaText");
const resetFallButton = document.getElementById("resetFallButton");

const gravityCanvas = document.getElementById("gravityCanvas");
const gravityCtx = gravityCanvas.getContext("2d");

const BASE_GRAVITY = 9.8;
const FALL_HEIGHT = 100;

let gMultiplier = Number(gSlider.value);
let gravityAcceleration = BASE_GRAVITY * gMultiplier;
let ballHeight = FALL_HEIGHT;
let ballVelocity = 0;
let isBallOnGround = false;

function setGMultiplier(value) {
  gMultiplier = Number(value);
  gravityAcceleration = BASE_GRAVITY * gMultiplier;
  gSlider.value = String(gMultiplier);
  orbitGSlider.value = String(gMultiplier);
  updateGravityData();
  updateOrbitData();
}

gSlider.addEventListener("input", function () {
  setGMultiplier(gSlider.value);
});

orbitGSlider.addEventListener("input", function () {
  setGMultiplier(orbitGSlider.value);
});

resetFallButton.addEventListener("click", resetFreeFall);

function resetFreeFall() {
  ballHeight = FALL_HEIGHT;
  ballVelocity = 0;
  isBallOnGround = false;
  updateGravityData();
}

function updateGravityData() {
  const gText = `${gMultiplier.toFixed(1)} 倍`;
  const accelerationText = `${gravityAcceleration.toFixed(2)} m/s²`;
  const heightText = `${ballHeight.toFixed(2)} m`;
  const velocityText = `${ballVelocity.toFixed(2)} m/s`;

  gMultiplierText.textContent = gText;
  orbitGMultiplierText.textContent = gText;
  gravityAccelerationText.textContent = accelerationText;
  ballHeightText.textContent = heightText;
  ballVelocityText.textContent = velocityText;
  fallStatusText.textContent = isBallOnGround ? "已落地" : "下落中";

  stageGravityAccelerationText.textContent = accelerationText;
  stageBallHeightText.textContent = heightText;
  stageBallVelocityText.textContent = velocityText;

  gravityFormulaText.innerHTML = `<code>g = 9.8 * ${gMultiplier.toFixed(1)} = ${gravityAcceleration.toFixed(2)} m/s²</code>`;
  fallVelocityFormulaText.innerHTML = `<code>速度更新：v = v + ${gravityAcceleration.toFixed(2)} * Δt，当前 v = ${ballVelocity.toFixed(2)} m/s</code>`;
  fallHeightFormulaText.innerHTML = `<code>高度更新：h = h - v * Δt，当前 h = ${ballHeight.toFixed(2)} m</code>`;
}

function updateFreeFall(deltaTime) {
  if (isBallOnGround) {
    return;
  }

  ballVelocity += gravityAcceleration * deltaTime;
  ballHeight -= ballVelocity * deltaTime;

  if (ballHeight <= 0) {
    ballHeight = 0;
    isBallOnGround = true;
  }

  updateGravityData();
}

function drawGravityExperiment() {
  const ctx = gravityCtx;
  const canvas = gravityCanvas;

  ctx.save();
  const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGradient.addColorStop(0, "#071225");
  bgGradient.addColorStop(0.55, "#050914");
  bgGradient.addColorStop(1, "#0b1728");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const labGlow = ctx.createRadialGradient(380, 230, 20, 380, 230, 330);
  labGlow.addColorStop(0, "rgba(79, 184, 255, 0.14)");
  labGlow.addColorStop(1, "rgba(79, 184, 255, 0)");
  ctx.fillStyle = labGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f5f7fb";
  ctx.font = "22px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText("自由落体：G 倍率越大，小球下落越快", canvas.width / 2, 38);

  const topY = 78;
  const groundY = 350;
  const scaleX = 190;
  const ballX = 440;
  const ballRadius = 20;

  drawGlassPanel(ctx, 66, 64, 470, 310, "落体实验窗口");

  ctx.strokeStyle = "rgba(174, 187, 208, 0.65)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(scaleX, topY);
  ctx.lineTo(scaleX, groundY);
  ctx.stroke();

  for (let i = 0; i <= 10; i++) {
    const tickY = topY + (groundY - topY) * (i / 10);
    ctx.beginPath();
    ctx.moveTo(scaleX - 10, tickY);
    ctx.lineTo(scaleX + (i % 5 === 0 ? 16 : 9), tickY);
    ctx.strokeStyle = "rgba(174, 187, 208, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const groundGradient = ctx.createLinearGradient(110, groundY - 10, 790, groundY + 18);
  groundGradient.addColorStop(0, "#1b8f5a");
  groundGradient.addColorStop(0.5, "#35d07f");
  groundGradient.addColorStop(1, "#0f766e");
  ctx.strokeStyle = groundGradient;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(110, groundY);
  ctx.lineTo(790, groundY);
  ctx.stroke();

  ctx.fillStyle = "#aebbd0";
  ctx.font = "14px Microsoft YaHei";
  ctx.textAlign = "right";
  ctx.fillText("100 m", scaleX - 14, topY + 5);
  ctx.fillText("50 m", scaleX - 14, (topY + groundY) / 2 + 5);
  ctx.fillText("0 m", scaleX - 14, groundY + 5);

  const fallProgress = (FALL_HEIGHT - ballHeight) / FALL_HEIGHT;
  const ballY = topY + fallProgress * (groundY - topY);

  ctx.save();
  ctx.shadowColor = "rgba(255, 209, 102, 0.45)";
  ctx.shadowBlur = 18;
  const ballGradient = ctx.createRadialGradient(ballX - 7, ballY - 8, 3, ballX, ballY, ballRadius);
  ballGradient.addColorStop(0, "#fff8d6");
  ballGradient.addColorStop(0.42, "#ffd166");
  ballGradient.addColorStop(1, "#f97316");
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
  ctx.fillStyle = ballGradient;
  ctx.fill();
  ctx.strokeStyle = "#ffe7a6";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  const arrowLength = clamp(ballVelocity * 2.4, 8, 120);

  ctx.save();
  ctx.shadowColor = "rgba(79, 184, 255, 0.5)";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#4fb8ff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ballX + 58, ballY - 10);
  ctx.lineTo(ballX + 58, ballY - 10 + arrowLength);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(ballX + 48, ballY - 22 + arrowLength);
  ctx.lineTo(ballX + 58, ballY - 10 + arrowLength);
  ctx.lineTo(ballX + 68, ballY - 22 + arrowLength);
  ctx.stroke();

  ctx.fillStyle = "#4fb8ff";
  ctx.font = "15px Microsoft YaHei";
  ctx.textAlign = "left";
  ctx.fillText("速度方向", ballX + 78, ballY + 20);
  ctx.restore();

  drawGlassPanel(ctx, 590, 84, 250, 210, "实时数据");
  drawPanelRows(ctx, 608, 132, [
    { label: "G 倍率", value: `${gMultiplier.toFixed(1)} 倍` },
    { label: "g", value: `${gravityAcceleration.toFixed(2)} m/s²` },
    { label: "高度", value: `${ballHeight.toFixed(2)} m` },
    { label: "速度", value: `${ballVelocity.toFixed(2)} m/s` }
  ]);

  ctx.fillStyle = isBallOnGround ? "#ff8a3d" : "#35d07f";
  ctx.font = "bold 16px Microsoft YaHei";
  ctx.textAlign = "left";
  ctx.fillText(isBallOnGround ? "小球已经落地" : "小球正在下落", 608, 270);

  ctx.restore();
}

// =========================================================
// 常数二：G 与双天体系统
// =========================================================

const BODY_PRESETS = {
  sun: {
    name: "太阳",
    mass: 1.989e30,
    radius: 696000,
    volume: 1.412e18,
    colorInner: "#fff3bf",
    colorOuter: "#ff8a3d"
  },
  earth: {
    name: "地球",
    mass: 5.972e24,
    radius: 6371,
    volume: 1.083e12,
    colorInner: "#9be7ff",
    colorOuter: "#2672ff"
  },
  moon: {
    name: "月球",
    mass: 7.35e22,
    radius: 1737.5,
    volume: 2.197e10,
    colorInner: "#f2f2f2",
    colorOuter: "#8b95a7"
  },
  mars: {
    name: "火星",
    mass: 6.417e23,
    radius: 3389.5,
    volume: 1.6318e11,
    colorInner: "#ffc08a",
    colorOuter: "#c44b2c"
  }
};

const centralPresetSelect = document.getElementById("centralPresetSelect");
const orbitingPresetSelect = document.getElementById("orbitingPresetSelect");
const centralMassInput = document.getElementById("centralMassInput");
const orbitingMassInput = document.getElementById("orbitingMassInput");
const centralRadiusInput = document.getElementById("centralRadiusInput");
const orbitingRadiusInput = document.getElementById("orbitingRadiusInput");
const initialDistanceSlider = document.getElementById("initialDistanceSlider");
const initialSpeedSlider = document.getElementById("initialSpeedSlider");
const initialDistanceText = document.getElementById("initialDistanceText");
const initialSpeedText = document.getElementById("initialSpeedText");
const resetOrbitButton = document.getElementById("resetOrbitButton");
const orbitStatusText = document.getElementById("orbitStatusText");
const orbitDistanceText = document.getElementById("orbitDistanceText");
const orbitSpeedText = document.getElementById("orbitSpeedText");
const orbitGravityText = document.getElementById("orbitGravityText");
const centralBodyText = document.getElementById("centralBodyText");
const orbitingBodyText = document.getElementById("orbitingBodyText");
const stageOrbitStatusText = document.getElementById("stageOrbitStatusText");
const stageOrbitDistanceText = document.getElementById("stageOrbitDistanceText");
const stageOrbitSpeedText = document.getElementById("stageOrbitSpeedText");
const orbitMuFormulaText = document.getElementById("orbitMuFormulaText");
const orbitAccelerationFormulaText = document.getElementById("orbitAccelerationFormulaText");

const orbitCanvas = document.getElementById("orbitCanvas");
const orbitCtx = orbitCanvas.getContext("2d");

const ORBIT_CENTER_X = 330;
const ORBIT_CENTER_Y = orbitCanvas.height / 2;
const ORBIT_MU_BASE = 2160000;
const MAX_TRAIL_POINTS = 540;

let centralBody = createBodyFromInputs("central");
let orbitingBody = createBodyFromInputs("orbiting");
let orbitingBodyX = ORBIT_CENTER_X + Number(initialDistanceSlider.value);
let orbitingBodyY = ORBIT_CENTER_Y;
let orbitingBodyVX = 0;
let orbitingBodyVY = Number(initialSpeedSlider.value);
let orbitTrail = [];
let orbitStatus = "运行中";
let isOrbitStopped = false;

function readPositiveNumber(inputElement, fallbackValue) {
  const value = Number(inputElement.value);
  return Number.isFinite(value) && value > 0 ? value : fallbackValue;
}

function getPresetLabel(selectElement, customLabel) {
  if (selectElement.value === "custom") {
    return customLabel;
  }

  return BODY_PRESETS[selectElement.value].name;
}

function createBodyFromInputs(kind) {
  const isCentral = kind === "central";
  const selectElement = isCentral ? centralPresetSelect : orbitingPresetSelect;
  const massInput = isCentral ? centralMassInput : orbitingMassInput;
  const radiusInput = isCentral ? centralRadiusInput : orbitingRadiusInput;
  const fallbackPreset = isCentral ? BODY_PRESETS.sun : BODY_PRESETS.earth;
  const preset = BODY_PRESETS[selectElement.value] || fallbackPreset;

  return {
    name: getPresetLabel(selectElement, isCentral ? "中心天体 A" : "运动天体 B"),
    mass: readPositiveNumber(massInput, preset.mass),
    radius: readPositiveNumber(radiusInput, preset.radius),
    colorInner: preset.colorInner,
    colorOuter: preset.colorOuter
  };
}

function applyPresetToInputs(kind) {
  const isCentral = kind === "central";
  const selectElement = isCentral ? centralPresetSelect : orbitingPresetSelect;
  const massInput = isCentral ? centralMassInput : orbitingMassInput;
  const radiusInput = isCentral ? centralRadiusInput : orbitingRadiusInput;
  const preset = BODY_PRESETS[selectElement.value];

  if (!preset) {
    return;
  }

  massInput.value = preset.mass;
  radiusInput.value = preset.radius;
}

function updateBodiesFromControls() {
  centralBody = createBodyFromInputs("central");
  orbitingBody = createBodyFromInputs("orbiting");
  initialDistanceText.textContent = `${Number(initialDistanceSlider.value)} px`;
  initialSpeedText.textContent = `${Number(initialSpeedSlider.value)} px/s`;
}

function getTeachingMassScale() {
  // 真实质量跨度太大，所以这里对质量影响做平方根缩放并限制范围。
  const massScale = Math.sqrt(centralBody.mass / BODY_PRESETS.sun.mass);
  return clamp(massScale, 0.18, 2.5);
}

function calculateOrbitMu() {
  return ORBIT_MU_BASE * gMultiplier * getTeachingMassScale();
}

function scaleBodyRadius(realRadiusKm, minRadius, maxRadius) {
  const minRealRadius = BODY_PRESETS.moon.radius;
  const maxRealRadius = BODY_PRESETS.sun.radius;
  const logValue = Math.log10(realRadiusKm);
  const logMin = Math.log10(minRealRadius);
  const logMax = Math.log10(maxRealRadius);
  const t = clamp((logValue - logMin) / (logMax - logMin), 0, 1);
  return minRadius + (maxRadius - minRadius) * t;
}

function resetOrbit() {
  updateBodiesFromControls();

  const initialDistance = Number(initialDistanceSlider.value);
  const initialSpeed = Number(initialSpeedSlider.value);

  orbitingBodyX = ORBIT_CENTER_X + initialDistance;
  orbitingBodyY = ORBIT_CENTER_Y;
  orbitingBodyVX = 0;
  orbitingBodyVY = initialSpeed;
  orbitTrail = [];
  orbitStatus = "运行中";
  isOrbitStopped = false;

  updateOrbitData();
}

function updateOrbit(deltaTime) {
  if (isOrbitStopped) {
    return;
  }

  updateBodiesFromControls();

  const dx = ORBIT_CENTER_X - orbitingBodyX;
  const dy = ORBIT_CENTER_Y - orbitingBodyY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const centralDrawRadius = scaleBodyRadius(centralBody.radius, 20, 42);
  const orbitingDrawRadius = scaleBodyRadius(orbitingBody.radius, 7, 18);

  if (distance < centralDrawRadius + orbitingDrawRadius) {
    orbitStatus = "发生碰撞";
    isOrbitStopped = true;
    updateOrbitData();
    return;
  }

  if (distance > 470) {
    orbitStatus = "逃逸";
    isOrbitStopped = true;
    updateOrbitData();
    return;
  }

  const orbitMu = calculateOrbitMu();
  const acceleration = orbitMu / (distance * distance);
  const ax = (acceleration * dx) / distance;
  const ay = (acceleration * dy) / distance;

  orbitingBodyVX += ax * deltaTime;
  orbitingBodyVY += ay * deltaTime;
  orbitingBodyX += orbitingBodyVX * deltaTime;
  orbitingBodyY += orbitingBodyVY * deltaTime;

  orbitTrail.push({ x: orbitingBodyX, y: orbitingBodyY });

  if (orbitTrail.length > MAX_TRAIL_POINTS) {
    orbitTrail.shift();
  }

  orbitStatus = "运行中";
  updateOrbitData();
}

function updateOrbitData() {
  updateBodiesFromControls();

  const dx = orbitingBodyX - ORBIT_CENTER_X;
  const dy = orbitingBodyY - ORBIT_CENTER_Y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const speed = Math.sqrt(orbitingBodyVX * orbitingBodyVX + orbitingBodyVY * orbitingBodyVY);
  const orbitMu = calculateOrbitMu();
  const orbitMuRatio = orbitMu / ORBIT_MU_BASE;
  const orbitAcceleration = orbitMu / Math.max(distance * distance, 1);

  orbitStatusText.textContent = orbitStatus;
  orbitDistanceText.textContent = `${distance.toFixed(0)} px`;
  orbitSpeedText.textContent = `${speed.toFixed(0)} px/s`;
  orbitGravityText.textContent = `${orbitMuRatio.toFixed(2)} 倍`;
  centralBodyText.textContent = centralBody.name;
  orbitingBodyText.textContent = orbitingBody.name;

  stageOrbitStatusText.textContent = orbitStatus;
  stageOrbitDistanceText.textContent = `${distance.toFixed(0)} px`;
  stageOrbitSpeedText.textContent = `${speed.toFixed(0)} px/s`;

  orbitMuFormulaText.innerHTML = `<code>轨道引力参数 = ${ORBIT_MU_BASE} * ${gMultiplier.toFixed(1)} * ${getTeachingMassScale().toFixed(2)} = ${orbitMu.toFixed(0)}</code>`;
  orbitAccelerationFormulaText.innerHTML = `<code>轨道加速度 = ${orbitMu.toFixed(0)} / ${distance.toFixed(0)}² = ${orbitAcceleration.toFixed(2)} px/s²</code>`;
}

function drawBody(ctx, x, y, radius, body) {
  const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.35, 2, x, y, radius);
  gradient.addColorStop(0, body.colorInner);
  gradient.addColorStop(1, body.colorOuter);

  ctx.save();
  ctx.shadowColor = body.colorOuter;
  ctx.shadowBlur = Math.max(12, radius * 0.6);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(245, 247, 251, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawOrbitExperiment() {
  const ctx = orbitCtx;
  const canvas = orbitCanvas;
  const initialDistance = Number(initialDistanceSlider.value);
  const centralDrawRadius = scaleBodyRadius(centralBody.radius, 20, 42);
  const orbitingDrawRadius = scaleBodyRadius(orbitingBody.radius, 7, 18);
  const speed = Math.sqrt(orbitingBodyVX * orbitingBodyVX + orbitingBodyVY * orbitingBodyVY);

  drawStarField(ctx, canvas, 135);

  const orbitGlow = ctx.createRadialGradient(ORBIT_CENTER_X, ORBIT_CENTER_Y, 30, ORBIT_CENTER_X, ORBIT_CENTER_Y, 330);
  orbitGlow.addColorStop(0, "rgba(255, 209, 102, 0.14)");
  orbitGlow.addColorStop(0.55, "rgba(79, 184, 255, 0.07)");
  orbitGlow.addColorStop(1, "rgba(79, 184, 255, 0)");
  ctx.fillStyle = orbitGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f5f7fb";
  ctx.font = "22px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText("双天体系统：中心天体 A 吸引运动天体 B", canvas.width / 2, 38);

  ctx.beginPath();
  ctx.arc(ORBIT_CENTER_X, ORBIT_CENTER_Y, initialDistance, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(174, 187, 208, 0.34)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  if (orbitTrail.length > 1) {
    ctx.beginPath();
    ctx.moveTo(orbitTrail[0].x, orbitTrail[0].y);

    for (let i = 1; i < orbitTrail.length; i++) {
      ctx.lineTo(orbitTrail[i].x, orbitTrail[i].y);
    }

    ctx.strokeStyle = "#4fb8ff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(orbitingBodyX, orbitingBodyY);
  ctx.lineTo(ORBIT_CENTER_X, ORBIT_CENTER_Y);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.48)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawBody(ctx, ORBIT_CENTER_X, ORBIT_CENTER_Y, centralDrawRadius, centralBody);

  ctx.fillStyle = "rgba(8, 15, 31, 0.72)";
  drawRoundedRect(ctx, ORBIT_CENTER_X - 45, ORBIT_CENTER_Y + centralDrawRadius + 8, 90, 28, 8);
  ctx.fill();
  ctx.fillStyle = "#f5f7fb";
  ctx.font = "bold 14px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText(`A：${centralBody.name}`, ORBIT_CENTER_X, ORBIT_CENTER_Y + centralDrawRadius + 24);

  drawBody(ctx, orbitingBodyX, orbitingBodyY, orbitingDrawRadius, orbitingBody);

  ctx.fillStyle = "rgba(8, 15, 31, 0.72)";
  drawRoundedRect(ctx, orbitingBodyX - 44, orbitingBodyY + orbitingDrawRadius + 6, 88, 26, 8);
  ctx.fill();
  ctx.fillStyle = "#f5f7fb";
  ctx.font = "bold 13px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText(`B：${orbitingBody.name}`, orbitingBodyX, orbitingBodyY + orbitingDrawRadius + 23);

  if (speed > 0) {
    const arrowScale = 0.42;
    const arrowEndX = orbitingBodyX + orbitingBodyVX * arrowScale;
    const arrowEndY = orbitingBodyY + orbitingBodyVY * arrowScale;

    ctx.save();
    ctx.shadowColor = "rgba(53, 208, 127, 0.45)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(orbitingBodyX, orbitingBodyY);
    ctx.lineTo(arrowEndX, arrowEndY);
    ctx.strokeStyle = "#35d07f";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#35d07f";
    ctx.font = "bold 14px Microsoft YaHei";
    ctx.textAlign = "left";
    ctx.fillText("v", arrowEndX + 8, arrowEndY);
    ctx.restore();
  }

  const dx = orbitingBodyX - ORBIT_CENTER_X;
  const dy = orbitingBodyY - ORBIT_CENTER_Y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  drawGlassPanel(ctx, 624, 72, 248, 330, "双天体实时数据");
  drawPanelRows(ctx, 642, 120, [
    { label: "A 质量", value: `${formatScientific(centralBody.mass)} kg` },
    { label: "B 质量", value: `${formatScientific(orbitingBody.mass)} kg` },
    { label: "G 倍率", value: `${gMultiplier.toFixed(1)} 倍` },
    { label: "状态", value: orbitStatus, color: isOrbitStopped ? "#ff8a3d" : "#35d07f" },
    { label: "距离", value: `${distance.toFixed(0)} px` },
    { label: "速度", value: `${speed.toFixed(0)} px/s` }
  ]);

  ctx.fillStyle = "#aebbd0";
  ctx.font = "13px Microsoft YaHei";
  ctx.textAlign = "left";
  ctx.fillText("虚线：初始距离参考", 642, 306);
  ctx.fillText("蓝线：运动轨迹", 642, 330);
  ctx.fillText("黄线：引力方向", 642, 354);
  ctx.fillText("绿线：速度方向", 642, 378);

  if (isOrbitStopped) {
    ctx.fillStyle = "#ff8a3d";
    ctx.font = "bold 15px Microsoft YaHei";
    ctx.textAlign = "left";
    drawWrappedText(ctx, "轨道已停止，请调整参数后点击“重置轨道”", 642, 428, 205, 22);
  }

  ctx.fillStyle = isOrbitStopped ? "#ff8a3d" : "#35d07f";
  ctx.font = "bold 15px Microsoft YaHei";
  ctx.textAlign = "center";
  ctx.fillText(orbitStatus, ORBIT_CENTER_X, 464);
}

centralPresetSelect.addEventListener("change", function () {
  applyPresetToInputs("central");
  resetOrbit();
});

orbitingPresetSelect.addEventListener("change", function () {
  applyPresetToInputs("orbiting");
  resetOrbit();
});

centralMassInput.addEventListener("input", function () {
  centralPresetSelect.value = "custom";
  updateBodiesFromControls();
  updateOrbitData();
});

orbitingMassInput.addEventListener("input", function () {
  orbitingPresetSelect.value = "custom";
  updateBodiesFromControls();
  updateOrbitData();
});

centralRadiusInput.addEventListener("input", function () {
  centralPresetSelect.value = "custom";
  updateBodiesFromControls();
  updateOrbitData();
});

orbitingRadiusInput.addEventListener("input", function () {
  orbitingPresetSelect.value = "custom";
  updateBodiesFromControls();
  updateOrbitData();
});

initialDistanceSlider.addEventListener("input", resetOrbit);
initialSpeedSlider.addEventListener("input", resetOrbit);
resetOrbitButton.addEventListener("click", resetOrbit);

// =========================================================
// 动画循环
// =========================================================

let lastTimestamp = performance.now();

function animate(timestamp) {
  let deltaTime = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  // 如果浏览器切到后台再回来，限制单帧时间，避免动画突然跳跃。
  deltaTime = Math.min(deltaTime, 0.03);

  earthTime += deltaTime;

  if (isRelativityFormulaValid) {
    shipTime += deltaTime / gamma;
  }

  updateRelativityValues();
  drawRelativityExperiment();

  updateFreeFall(deltaTime);
  drawGravityExperiment();

  updateOrbit(deltaTime);
  drawOrbitExperiment();

  requestAnimationFrame(animate);
}

applyPresetToInputs("central");
applyPresetToInputs("orbiting");
updateRelativityValues();
updateGravityData();
resetOrbit();
requestAnimationFrame(animate);
