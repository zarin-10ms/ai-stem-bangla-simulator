window.StemAnimations = (() => {
    let canvas;
    let ctx;
    let width;
    let height;
    let animationFrame;
    let currentTemplate = "motion";
    let startTime = 0;
    let particles = [];

    let motionValues = {
        force: null,
        mass: null,
        acceleration: null,
    };

    let fractionValues = {
        first: "1/2",
        second: "1/3",
        operation: "+",
        answer: "5/6",
        stepOne: "হর সমান করি: 2 × 3 = 6",
        stepTwo: "লব বদলাই: 1×3 = 3, 1×2 = 2",
        stepThree: "লব যোগ করি: 3 + 2 = 5",
    };

    let atomValues = {
        proton: 6,
        neutron: 6,
        electron: 6,
    };

    function init(canvasId) {
        canvas = document.getElementById(canvasId);
        ctx = canvas.getContext("2d");
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);
    }

    function resizeCanvas() {
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;

        canvas.width = Math.floor(rect.width * ratio);
        canvas.height = Math.floor(rect.height * ratio);

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        width = rect.width;
        height = rect.height;
    }

    function start(template, data = {}) {
        currentTemplate = template || "motion";
        cancelAnimationFrame(animationFrame);
        startTime = performance.now();
        particles = createParticles(34);
        loop(data);
    }

    function loop(data) {
        const time = (performance.now() - startTime) / 1000;

        clear();
        drawBackground(time);

        if (currentTemplate === "motion") {
            drawMotion(time);
        } else if (currentTemplate === "flow") {
            drawFlow(time);
        } else if (currentTemplate === "graph") {
            if (data.topic && data.topic.includes("ভগ্নাংশ")) {
                drawFractionMath(time);
            } else {
                drawGraph(time);
            }
        } else if (currentTemplate === "particle") {
            drawParticle(time);
        } else if (currentTemplate === "circuit") {
            drawCircuit(time);
        } else if (currentTemplate === "circle") {
            drawCircleMath(time);
        } else {
            drawFlow(time);
        }

        drawWatermark();

        animationFrame = requestAnimationFrame(() => loop(data));
    }

    function clear() {
        ctx.clearRect(0, 0, width, height);
    }

    function drawBackground(time) {
        const gradient = ctx.createLinearGradient(0, 0, width, height);

        gradient.addColorStop(0, "#071123");
        gradient.addColorStop(0.55, "#0b1230");
        gradient.addColorStop(1, "#050714");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;

        const grid = 36;

        for (let x = (time * 12) % grid; x < width; x += grid) {
            line(x, 0, x, height);
        }

        for (let y = (time * 8) % grid; y < height; y += grid) {
            line(0, y, width, y);
        }

        ctx.restore();

        glow(width * 0.18, height * 0.2, 130, "rgba(114,247,209,0.16)");
        glow(width * 0.82, height * 0.26, 160, "rgba(138,167,255,0.18)");
    }

    function drawMotion(time) {
        const groundY = height * 0.68;
        const x = width * 0.18 + ((time * 110) % (width * 0.62));
        const y = groundY - 48;
        const pulse = Math.sin(time * 5) * 5;

        ctx.strokeStyle = "rgba(255,255,255,0.32)";
        ctx.lineWidth = 3;
        line(width * 0.1, groundY, width * 0.9, groundY);

        roundedRect(x - 55, y - 34, 110, 68, 18, "#72f7d1");

        ctx.fillStyle = "#06111a";
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("বস্তু", x, y + 6);

        arrow(x + 68, y, x + 170 + pulse, y, "#ffd166", "বল");
        arrow(x - 65, y + 28, x - 130 - pulse, y + 28, "#ff6b8a", "ঘর্ষণ");
        arrow(x, y - 50, x + 90, y - 90, "#8aa7ff", "বেগ");

        const F = motionValues.force;
        const m = motionValues.mass;
        const a = motionValues.acceleration;

        if (F !== null && m !== null && a !== null) {
            drawLabel(`F = ${F} N, m = ${m} kg, a = ${a} m/s²`, width * 0.5, height * 0.18, "#ffffff", 28);
        } else {
            drawLabel("F = ma", width * 0.5, height * 0.18, "#ffffff", 34);
        }

        drawLabel("বল যত বেশি, ত্বরণ তত বেশি", width * 0.5, height * 0.28, "#aab2d5", 18);
    }

    function drawFlow(time) {
        const items = [
            { label: "সূর্যালোক", x: 0.18, y: 0.34 },
            { label: "পানি", x: 0.42, y: 0.34 },
            { label: "CO₂", x: 0.66, y: 0.34 },
            { label: "খাদ্য + O₂", x: 0.52, y: 0.66 },
        ];

        items.forEach((item, index) => {
            const active = (Math.floor(time * 1.5) % items.length) === index;
            box(item.x * width, item.y * height, item.label, active);
        });

        arrow(width * 0.25, height * 0.34, width * 0.35, height * 0.34, "#72f7d1");
        arrow(width * 0.49, height * 0.34, width * 0.59, height * 0.34, "#72f7d1");
        arrow(width * 0.66, height * 0.43, width * 0.56, height * 0.59, "#ffd166");
        arrow(width * 0.42, height * 0.43, width * 0.48, height * 0.59, "#ffd166");

        drawPlant(width * 0.25, height * 0.7, time);
        drawLabel("ধাপে ধাপে প্রক্রিয়া", width * 0.5, height * 0.14, "#ffffff", 32);
    }

    function drawGraph(time) {
        const ox = width * 0.18;
        const oy = height * 0.78;
        const gx = width * 0.72;
        const gy = height * 0.55;
        const progress = Math.min(1, (time % 4) / 3);

        arrow(ox, oy, ox + gx, oy, "#ffffff", "x");
        arrow(ox, oy, ox, oy - gy, "#ffffff", "y");

        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.lineWidth = 1;

        for (let i = 1; i < 9; i++) {
            line(ox + i * gx / 9, oy, ox + i * gx / 9, oy - gy);
            line(ox, oy - i * gy / 8, ox + gx, oy - i * gy / 8);
        }

        ctx.strokeStyle = "#72f7d1";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + gx * progress, oy - gy * 0.72 * progress);
        ctx.stroke();

        const px = ox + gx * progress;
        const py = oy - gy * 0.72 * progress;

        circle(px, py, 8 + Math.sin(time * 8) * 2, "#ffd166");

        drawLabel("y = mx + c", width * 0.56, height * 0.18, "#ffffff", 34);
        drawLabel("গ্রাফে সম্পর্ক চোখের সামনে দেখা যায়", width * 0.56, height * 0.28, "#aab2d5", 18);
    }

    function drawFractionMath(time) {
        const stage = Math.floor((time % 8) / 2);

        drawLabel("ভগ্নাংশের চার অপারেশন", width * 0.5, height * 0.11, "#ffffff", 34);

        const y = height * 0.32;
        const boxW = 130;
        const gap = 36;
        const startX = width * 0.5 - boxW * 1.5 - gap;

        drawFractionBox(startX, y, fractionValues.first, "#72f7d1");
        drawLabel(fractionValues.operation, startX + boxW + gap, y, "#ffd166", 38);
        drawFractionBox(startX + boxW + gap * 2, y, fractionValues.second, "#8aa7ff");
        drawLabel("=", startX + boxW * 2 + gap * 3, y, "#ffffff", 38);
        drawFractionBox(startX + boxW * 2 + gap * 4, y, fractionValues.answer, "#ffd166");

        const panelX = width * 0.14;
        const panelY = height * 0.55;
        const panelW = width * 0.72;
        const panelH = height * 0.28;

        ctx.save();

        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.strokeStyle = "rgba(114,247,209,0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 22);
        ctx.fill();
        ctx.stroke();

        const steps = [
            fractionValues.stepOne || "প্রথম ধাপ",
            fractionValues.stepTwo || "দ্বিতীয় ধাপ",
            fractionValues.stepThree || "তৃতীয় ধাপ",
            `শেষ উত্তর: ${fractionValues.answer}`,
        ];

        steps.forEach((text, index) => {
            const active = stage === index;

            ctx.fillStyle = active ? "#72f7d1" : "rgba(255,255,255,0.72)";
            ctx.font = active ? "bold 22px sans-serif" : "18px sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";

            const dotX = panelX + 34;
            const textX = panelX + 66;
            const textY = panelY + 45 + index * 44;

            circle(dotX, textY, active ? 8 : 5, active ? "#72f7d1" : "#8aa7ff");
            ctx.fillText(text, textX, textY);
        });

        ctx.restore();

        drawFractionBar(time, stage);
    }

    function drawFractionBar(time, stage) {
        const barX = width * 0.2;
        const barY = height * 0.88;
        const barW = width * 0.6;
        const barH = 26;
        const progress = ((time % 2) / 2);

        ctx.save();

        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 18);
        ctx.fill();

        ctx.fillStyle = "rgba(114,247,209,0.86)";
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW * progress, barH, 18);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`ধাপ ${stage + 1}`, width * 0.5, barY + 52);

        ctx.restore();
    }

    function drawFractionBox(x, y, text, color) {
        ctx.save();

        ctx.fillStyle = "rgba(255,255,255,0.10)";
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.roundRect(x, y - 45, 130, 90, 18);
        ctx.fill();
        ctx.stroke();

        const parts = String(text).split("/");

        ctx.fillStyle = color;
        ctx.font = "bold 28px sans-serif";
        ctx.textAlign = "center";

        if (parts.length === 2) {
            ctx.fillText(parts[0], x + 65, y - 10);

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            line(x + 35, y, x + 95, y);

            ctx.fillText(parts[1], x + 65, y + 34);
        } else {
            ctx.fillText(text, x + 65, y + 10);
        }

        ctx.restore();
    }

    function drawParticle(time) {
        const cx = width * 0.5;
        const cy = height * 0.46;

        drawLabel("পরমাণুর গঠন", width * 0.5, height * 0.12, "#ffffff", 34);

        glow(cx, cy, 135, "rgba(255,107,138,0.18)");
        circle(cx, cy, 44, "#ff6b8a");
        drawLabel("নিউক্লিয়াস", cx, cy, "#ffffff", 15);

        const orbitCount = 3;

        for (let i = 0; i < orbitCount; i++) {
            ctx.save();
            ctx.strokeStyle = "rgba(255,255,255,0.28)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 120 + i * 38, 52 + i * 17, time * 0.35 + i, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        const electronCount = Math.min(atomValues.electron || 6, 18);

        for (let i = 0; i < electronCount; i++) {
            const angle = time * 1.8 + i * ((Math.PI * 2) / electronCount);
            const orbit = 122 + (i % 3) * 38;
            const orbitY = 52 + (i % 3) * 17;

            const x = cx + Math.cos(angle) * orbit;
            const y = cy + Math.sin(angle) * orbitY;

            circle(x, y, 7, "#72f7d1");
        }

        drawAtomInfo(width * 0.5, height * 0.79);
    }

    function drawAtomInfo(x, y) {
        ctx.save();

        ctx.fillStyle = "rgba(255,255,255,0.10)";
        ctx.strokeStyle = "rgba(114,247,209,0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - 280, y - 55, 560, 116, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#72f7d1";
        ctx.font = "bold 21px sans-serif";
        ctx.textAlign = "center";

        ctx.fillText(`Proton = ${atomValues.proton}`, x - 170, y - 12);
        ctx.fillText(`Neutron = ${atomValues.neutron}`, x, y - 12);
        ctx.fillText(`Electron = ${atomValues.electron}`, x + 170, y - 12);

        ctx.fillStyle = "#ffffff";
        ctx.font = "17px sans-serif";
        ctx.fillText("Neutron = Mass Number - Atomic Number", x, y + 30);

        ctx.restore();
    }

    function drawCircuit(time) {
        const left = width * 0.18;
        const right = width * 0.82;
        const top = height * 0.28;
        const bottom = height * 0.7;

        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 6;

        line(left, top, right, top);
        line(right, top, right, bottom);
        line(right, bottom, left, bottom);
        line(left, bottom, left, top);

        battery(left, height * 0.49);
        bulb(right, height * 0.49, time);

        for (let i = 0; i < 10; i++) {
            const t = (time * 0.24 + i / 10) % 1;
            const pos = circuitPoint(t, left, right, top, bottom);

            circle(pos.x, pos.y, 6, "#72f7d1");
        }

        drawLabel("বিদ্যুৎ প্রবাহ", width * 0.5, height * 0.14, "#ffffff", 34);
    }

    function drawCircleMath(time) {
        const cx = width * 0.5;
        const cy = height * 0.52;
        const r = Math.min(width, height) * 0.23;
        const progress = (time * 0.25) % 1;
        const angle = progress * Math.PI * 2;

        drawLabel("বৃত্তের পরিসীমা", width * 0.5, height * 0.13, "#ffffff", 34);
        drawLabel("পরিসীমা = ২πr", width * 0.5, height * 0.22, "#72f7d1", 30);

        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#72f7d1";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + angle);
        ctx.stroke();

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 4;
        line(cx, cy, cx + r, cy);

        circle(cx, cy, 8, "#ff6b8a");
        circle(
            cx + Math.cos(-Math.PI / 2 + angle) * r,
            cy + Math.sin(-Math.PI / 2 + angle) * r,
            12,
            "#ffd166"
        );

        drawLabel("r", cx + r / 2, cy - 12, "#ffd166", 20);
        drawLabel("পুরো বাইরের বাঁকা রেখাটিই পরিসীমা", cx, cy + r + 54, "#ffffff", 22);
    }

    function circuitPoint(t, left, right, top, bottom) {
        if (t < 0.25) return { x: left + (right - left) * (t / 0.25), y: top };
        if (t < 0.5) return { x: right, y: top + (bottom - top) * ((t - 0.25) / 0.25) };
        if (t < 0.75) return { x: right - (right - left) * ((t - 0.5) / 0.25), y: bottom };

        return {
            x: left,
            y: bottom - (bottom - top) * ((t - 0.75) / 0.25),
        };
    }

    function createParticles(count) {
        const arr = [];

        for (let i = 0; i < count; i++) {
            arr.push({
                x: 60 + Math.random() * 820,
                y: 70 + Math.random() * 360,
                vx: -2 + Math.random() * 4,
                vy: -2 + Math.random() * 4,
                r: 4 + Math.random() * 7,
            });
        }

        return arr;
    }

    function line(x1, y1, x2, y2) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    function arrow(x1, y1, x2, y2, color = "#72f7d1", label = "") {
        const angle = Math.atan2(y2 - y1, x2 - x1);

        ctx.save();

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 4;

        line(x1, y1, x2, y2);

        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(
            x2 - 14 * Math.cos(angle - Math.PI / 6),
            y2 - 14 * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
            x2 - 14 * Math.cos(angle + Math.PI / 6),
            y2 - 14 * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();

        if (label) {
            ctx.font = "bold 16px sans-serif";
            ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 - 10);
        }

        ctx.restore();
    }

    function roundedRect(x, y, w, h, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
    }

    function box(x, y, label, active) {
        const w = 145;
        const h = 70;

        ctx.save();

        ctx.shadowColor = active ? "#72f7d1" : "transparent";
        ctx.shadowBlur = active ? 28 : 0;

        roundedRect(
            x - w / 2,
            y - h / 2,
            w,
            h,
            18,
            active ? "rgba(114,247,209,0.92)" : "rgba(255,255,255,0.12)"
        );

        ctx.fillStyle = active ? "#06111a" : "#ffffff";
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x, y);

        ctx.restore();
    }

    function drawPlant(x, y, time) {
        ctx.save();

        ctx.strokeStyle = "#72f7d1";
        ctx.lineWidth = 8;

        line(x, y, x, y - 110);

        ctx.fillStyle = "#72f7d1";

        ctx.beginPath();
        ctx.ellipse(x - 38, y - 65, 38, 18, -0.5 + Math.sin(time) * 0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(x + 42, y - 92, 42, 20, 0.5 + Math.sin(time) * 0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function battery(x, y) {
        ctx.save();

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 5;

        line(x - 20, y - 50, x - 20, y + 50);
        line(x + 18, y - 32, x + 18, y + 32);

        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("+", x - 55, y - 25);
        ctx.fillText("-", x - 52, y + 36);

        ctx.restore();
    }

    function bulb(x, y, time) {
        glow(x, y, 80 + Math.sin(time * 8) * 12, "rgba(255,209,102,0.28)");

        ctx.save();

        ctx.strokeStyle = "#ffd166";
        ctx.fillStyle = "rgba(255,209,102,0.16)";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.arc(x, y, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 15px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("বাল্ব", x, y + 6);

        ctx.restore();
    }

    function circle(x, y, r, color) {
        ctx.save();

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function glow(x, y, r, color) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);

        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(255,255,255,0)");

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawLabel(text, x, y, color = "#ffffff", size = 22) {
        ctx.save();

        ctx.fillStyle = color;
        ctx.font = `bold ${size}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, x, y);

        ctx.restore();
    }

    function drawWatermark() {
        ctx.save();

        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.font = "13px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText("AI STEM Bangla Simulator", width - 18, height - 18);

        ctx.restore();
    }

    function setMotionValues(values) {
        motionValues = {
            force: values.force,
            mass: values.mass,
            acceleration: values.acceleration,
        };
    }

    function setFractionValues(values) {
        fractionValues = {
            first: values.first || "1/2",
            second: values.second || "1/3",
            operation: values.operation || "+",
            answer: values.answer || "5/6",
            stepOne: values.stepOne || "",
            stepTwo: values.stepTwo || "",
            stepThree: values.stepThree || "",
        };
    }

    function setAtomValues(values) {
        atomValues = {
            proton: values.proton,
            neutron: values.neutron,
            electron: values.electron,
        };
    }

    return {
        init,
        start,
        setMotionValues,
        setFractionValues,
        setAtomValues,
    };
})();