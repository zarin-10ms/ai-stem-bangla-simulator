const form = document.getElementById("topicForm");
const topicInput = document.getElementById("topicInput");
const loader = document.getElementById("loader");
const resultTitle = document.getElementById("resultTitle");
const subtitleText = document.getElementById("subtitleText");
const templateName = document.getElementById("templateName");
const statusText = document.getElementById("statusText");
const speakBtn = document.getElementById("speakBtn");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");
const screenshotBtn = document.getElementById("screenshotBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const videoPanel = document.getElementById("videoPanel");
const canvas = document.getElementById("simCanvas");

const physicsCard = document.getElementById("physicsCard");
const forceInput = document.getElementById("forceInput");
const massInput = document.getElementById("massInput");
const accelInput = document.getElementById("accelInput");
const calcPhysicsBtn = document.getElementById("calcPhysicsBtn");
const clearPhysicsBtn = document.getElementById("clearPhysicsBtn");
const calcResult = document.getElementById("calcResult");

const fractionCard = document.getElementById("fractionCard");
const fractionOne = document.getElementById("fractionOne");
const fractionTwo = document.getElementById("fractionTwo");
const fractionOperation = document.getElementById("fractionOperation");
const calcFractionBtn = document.getElementById("calcFractionBtn");
const clearFractionBtn = document.getElementById("clearFractionBtn");
const fractionResult = document.getElementById("fractionResult");

const atomCard = document.getElementById("atomCard");
const atomicNumberInput = document.getElementById("atomicNumberInput");
const massNumberInput = document.getElementById("massNumberInput");
const calcAtomBtn = document.getElementById("calcAtomBtn");
const clearAtomBtn = document.getElementById("clearAtomBtn");
const atomResult = document.getElementById("atomResult");

let lastNarration = "";
let typingTimer = null;

function getCSRFToken() {
    const tokenInput = document.querySelector("[name=csrfmiddlewaretoken]");
    return tokenInput ? tokenInput.value : "";
}

function setLoading(isLoading) {
    loader.classList.toggle("hidden", !isLoading);

    if (statusText) {
        statusText.textContent = isLoading ? "তৈরি হচ্ছে" : "প্রস্তুত";
    }
}

function typeText(element, text, speed = 18) {
    clearInterval(typingTimer);
    element.textContent = "";

    let index = 0;

    typingTimer = setInterval(() => {
        element.textContent += text[index] || "";
        index += 1;

        if (index >= text.length) {
            clearInterval(typingTimer);
        }
    }, speed);
}

function speakBangla(text) {
    if (!("speechSynthesis" in window)) {
        alert("এই ব্রাউজারে voice support নেই।");
        return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "bn-BD";
    utterance.rate = 0.92;
    utterance.pitch = 1.02;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const banglaVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("bn"));

    if (banglaVoice) {
        utterance.voice = banglaVoice;
    }

    window.speechSynthesis.speak(utterance);
}

function hideAllToolCards() {
    if (physicsCard) physicsCard.classList.add("hidden");
    if (fractionCard) fractionCard.classList.add("hidden");
    if (atomCard) atomCard.classList.add("hidden");
}

function showOrHidePhysicsCard(topic, template) {
    const physicsWords = ["নিউটন", "বল", "ভর", "ত্বরণ", "গতি", "force", "mass", "acceleration"];
    const lowerTopic = topic.toLowerCase();

    const isPhysicsTopic =
        template === "motion" ||
        physicsWords.some(word => lowerTopic.includes(word.toLowerCase()));

    if (physicsCard) {
        physicsCard.classList.toggle("hidden", !isPhysicsTopic);
    }
}

function showOrHideFractionCard(topic) {
    const fractionWords = ["ভগ্নাংশ", "fraction", "যোগ", "বিয়োগ", "গুণ", "ভাগ"];
    const lowerTopic = topic.toLowerCase();

    const isFractionTopic = fractionWords.some(word =>
        lowerTopic.includes(word.toLowerCase())
    );

    if (fractionCard) {
        fractionCard.classList.toggle("hidden", !isFractionTopic);
    }
}

function showOrHideAtomCard(topic, template) {
    const atomWords = [
        "পরমাণু",
        "পরমানু",
        "প্রোটন",
        "নিউট্রন",
        "ইলেকট্রন",
        "atomic",
        "atom",
        "proton",
        "neutron",
        "electron"
    ];

    const lowerTopic = topic.toLowerCase();

    const isAtomTopic =
        template === "particle" ||
        atomWords.some(word => lowerTopic.includes(word.toLowerCase()));

    if (atomCard) {
        atomCard.classList.toggle("hidden", !isAtomTopic);
    }
}

async function generateSimulation(topic) {
    setLoading(true);

    try {
        const response = await fetch("/api/generate/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCSRFToken(),
            },
            body: JSON.stringify({ topic }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "কিছু ভুল হয়েছে।");
        }

        resultTitle.textContent = data.title;

        if (templateName) {
            templateName.textContent = data.template;
        }

        if (statusText) {
            statusText.textContent = data.is_demo ? "প্রস্তুত" : "AI প্রস্তুত";
        }

        showOrHidePhysicsCard(topic, data.template);
        showOrHideFractionCard(topic);
        showOrHideAtomCard(topic, data.template);

        lastNarration = `${data.title}. ${data.explanation}`;
        typeText(subtitleText, data.explanation);

        window.StemAnimations.start(data.template, {
            title: data.title,
            explanation: data.explanation,
            topic,
        });

    } catch (error) {
        hideAllToolCards();

        if (statusText) {
            statusText.textContent = "Error";
        }

        resultTitle.textContent = "দুঃখিত!";
        subtitleText.textContent = error.message;
    } finally {
        setLoading(false);
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const topic = topicInput.value.trim();

    if (!topic) return;

    generateSimulation(topic);
});

document.querySelectorAll("[data-topic]").forEach(button => {
    button.addEventListener("click", () => {
        topicInput.value = button.dataset.topic;
        generateSimulation(button.dataset.topic);
    });
});

if (speakBtn) {
    speakBtn.addEventListener("click", () => {
        if (lastNarration) {
            speakBangla(lastNarration);
        }
    });
}

if (stopVoiceBtn) {
    stopVoiceBtn.addEventListener("click", () => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    });
}

if (screenshotBtn) {
    screenshotBtn.addEventListener("click", () => {
        const link = document.createElement("a");
        link.download = "ai-stem-bangla-simulation.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}

if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", async () => {
        if (!document.fullscreenElement) {
            await videoPanel.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    });
}

function valueOf(input) {
    const value = parseFloat(input.value);
    return Number.isFinite(value) ? value : null;
}

function calculateNewton() {
    let F = valueOf(forceInput);
    let m = valueOf(massInput);
    let a = valueOf(accelInput);

    const filled = [F, m, a].filter(value => value !== null).length;

    if (filled < 2) {
        calcResult.textContent = "কমপক্ষে ২টি মান দিন।";
        return;
    }

    if (F !== null && m !== null && a === null) {
        if (m === 0) {
            calcResult.textContent = "Mass 0 হতে পারে না।";
            return;
        }

        a = F / m;
        accelInput.value = a.toFixed(2);
        calcResult.textContent = `a = F ÷ m = ${F} ÷ ${m} = ${a.toFixed(2)} m/s²`;

    } else if (F !== null && a !== null && m === null) {
        if (a === 0) {
            calcResult.textContent = "Acceleration 0 হলে mass বের করা যাবে না।";
            return;
        }

        m = F / a;
        massInput.value = m.toFixed(2);
        calcResult.textContent = `m = F ÷ a = ${F} ÷ ${a} = ${m.toFixed(2)} kg`;

    } else if (m !== null && a !== null && F === null) {
        F = m * a;
        forceInput.value = F.toFixed(2);
        calcResult.textContent = `F = m × a = ${m} × ${a} = ${F.toFixed(2)} N`;

    } else {
        calcResult.textContent = `F = ${F} N, m = ${m} kg, a = ${a} m/s²`;
    }

    if (window.StemAnimations && window.StemAnimations.setMotionValues) {
        window.StemAnimations.setMotionValues({
            force: F,
            mass: m,
            acceleration: a,
        });
    }
}

if (calcPhysicsBtn) {
    calcPhysicsBtn.addEventListener("click", calculateNewton);
}

if (clearPhysicsBtn) {
    clearPhysicsBtn.addEventListener("click", () => {
        forceInput.value = "";
        massInput.value = "";
        accelInput.value = "";
        calcResult.textContent = "F = m × a";

        if (window.StemAnimations && window.StemAnimations.setMotionValues) {
            window.StemAnimations.setMotionValues({
                force: null,
                mass: null,
                acceleration: null,
            });
        }
    });
}

function parseFraction(text) {
    const cleaned = text.trim();

    if (cleaned.includes("/")) {
        const parts = cleaned.split("/");
        const n = parseInt(parts[0]);
        const d = parseInt(parts[1]);

        if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) {
            return null;
        }

        return { n, d };
    }

    const whole = parseInt(cleaned);

    if (!Number.isFinite(whole)) return null;

    return { n: whole, d: 1 };
}

function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);

    while (b !== 0) {
        const temp = b;
        b = a % b;
        a = temp;
    }

    return a;
}

function simplifyFraction(frac) {
    const divisor = gcd(frac.n, frac.d);

    let n = frac.n / divisor;
    let d = frac.d / divisor;

    if (d < 0) {
        n = -n;
        d = -d;
    }

    return { n, d };
}

function fractionText(frac) {
    if (frac.d === 1) return `${frac.n}`;
    return `${frac.n}/${frac.d}`;
}

function calculateFraction() {
    const f1 = parseFraction(fractionOne.value);
    const f2 = parseFraction(fractionTwo.value);
    const op = fractionOperation.value;

    if (!f1 || !f2) {
        fractionResult.textContent = "সঠিক ভগ্নাংশ দিন। যেমন: 1/2";
        return;
    }

    let result;
    let sign;
    let stepOne = "";
    let stepTwo = "";
    let stepThree = "";

    if (op === "add") {
        const commonD = f1.d * f2.d;
        const newN1 = f1.n * f2.d;
        const newN2 = f2.n * f1.d;

        result = {
            n: newN1 + newN2,
            d: commonD,
        };

        sign = "+";
        stepOne = `হর সমান করি: ${f1.d} × ${f2.d} = ${commonD}`;
        stepTwo = `লব বদলাই: ${f1.n}×${f2.d} = ${newN1}, ${f2.n}×${f1.d} = ${newN2}`;
        stepThree = `লব যোগ করি: ${newN1} + ${newN2} = ${result.n}`;
    }

    if (op === "subtract") {
        const commonD = f1.d * f2.d;
        const newN1 = f1.n * f2.d;
        const newN2 = f2.n * f1.d;

        result = {
            n: newN1 - newN2,
            d: commonD,
        };

        sign = "-";
        stepOne = `হর সমান করি: ${f1.d} × ${f2.d} = ${commonD}`;
        stepTwo = `লব বদলাই: ${f1.n}×${f2.d} = ${newN1}, ${f2.n}×${f1.d} = ${newN2}`;
        stepThree = `লব বিয়োগ করি: ${newN1} - ${newN2} = ${result.n}`;
    }

    if (op === "multiply") {
        result = {
            n: f1.n * f2.n,
            d: f1.d * f2.d,
        };

        sign = "×";
        stepOne = `লব × লব: ${f1.n} × ${f2.n} = ${result.n}`;
        stepTwo = `হর × হর: ${f1.d} × ${f2.d} = ${result.d}`;
        stepThree = `উত্তর: ${result.n}/${result.d}`;
    }

    if (op === "divide") {
        if (f2.n === 0) {
            fractionResult.textContent = "০ দিয়ে ভাগ করা যাবে না।";
            return;
        }

        result = {
            n: f1.n * f2.d,
            d: f1.d * f2.n,
        };

        sign = "÷";
        stepOne = `দ্বিতীয় ভগ্নাংশ উল্টাই: ${fractionText(f2)} → ${f2.d}/${f2.n}`;
        stepTwo = `ভাগ চিহ্ন গুণ হয়: ${fractionText(f1)} × ${f2.d}/${f2.n}`;
        stepThree = `গুণ করি: ${f1.n}×${f2.d} / ${f1.d}×${f2.n}`;
    }

    const simple = simplifyFraction(result);

    fractionResult.textContent =
        `${fractionText(f1)} ${sign} ${fractionText(f2)} = ${fractionText(simple)}`;

    if (window.StemAnimations && window.StemAnimations.setFractionValues) {
        window.StemAnimations.setFractionValues({
            first: fractionText(f1),
            second: fractionText(f2),
            operation: sign,
            answer: fractionText(simple),
            stepOne,
            stepTwo,
            stepThree,
        });
    }
}

if (calcFractionBtn) {
    calcFractionBtn.addEventListener("click", calculateFraction);
}

if (clearFractionBtn) {
    clearFractionBtn.addEventListener("click", () => {
        fractionOne.value = "";
        fractionTwo.value = "";
        fractionOperation.value = "add";
        fractionResult.textContent = "উত্তর এখানে দেখা যাবে";

        if (window.StemAnimations && window.StemAnimations.setFractionValues) {
            window.StemAnimations.setFractionValues({
                first: "1/2",
                second: "1/3",
                operation: "+",
                answer: "5/6",
                stepOne: "হর সমান করি: 2 × 3 = 6",
                stepTwo: "লব বদলাই: 1×3 = 3, 1×2 = 2",
                stepThree: "লব যোগ করি: 3 + 2 = 5",
            });
        }
    });
}

function calculateAtom() {
    const Z = parseInt(atomicNumberInput.value);
    const A = parseInt(massNumberInput.value);

    if (!Number.isFinite(Z) || !Number.isFinite(A)) {
        atomResult.textContent = "Atomic Number ও Mass Number দিন।";
        return;
    }

    if (Z <= 0 || A <= 0) {
        atomResult.textContent = "দুইটি সংখ্যাই ০ এর বেশি হতে হবে।";
        return;
    }

    if (A < Z) {
        atomResult.textContent = "Mass Number Atomic Number এর চেয়ে ছোট হতে পারে না।";
        return;
    }

    const proton = Z;
    const neutron = A - Z;
    const electron = Z;

    atomResult.textContent =
        `Proton = ${proton}, Neutron = ${A} - ${Z} = ${neutron}, Electron = ${electron}`;

    if (window.StemAnimations && window.StemAnimations.setAtomValues) {
        window.StemAnimations.setAtomValues({
            proton,
            neutron,
            electron,
        });
    }
}

if (calcAtomBtn) {
    calcAtomBtn.addEventListener("click", calculateAtom);
}

if (clearAtomBtn) {
    clearAtomBtn.addEventListener("click", () => {
        atomicNumberInput.value = "";
        massNumberInput.value = "";
        atomResult.textContent = "Proton = Z, Neutron = A - Z, Electron = Z";

        if (window.StemAnimations && window.StemAnimations.setAtomValues) {
            window.StemAnimations.setAtomValues({
                proton: 6,
                neutron: 6,
                electron: 6,
            });
        }
    });
}

window.addEventListener("load", () => {
    window.StemAnimations.init("simCanvas");

    hideAllToolCards();

    window.StemAnimations.start("motion", {
        title: "AI STEM Bangla Simulator",
        explanation: "একটি টপিক লিখুন এবং AI অ্যানিমেশন দেখুন।",
        topic: "demo",
    });
});