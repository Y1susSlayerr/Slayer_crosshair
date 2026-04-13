const resourceName = typeof GetParentResourceName === 'function'
    ? GetParentResourceName()
    : 'slayer_crosshair';

const menu = document.getElementById('menu');
const crosshair = document.getElementById('crosshair');
const menuPreview = document.getElementById('menuPreview');

const enabledToggle = document.getElementById('enabledToggle');
const crossToggle = document.getElementById('crossToggle');
const dotToggle = document.getElementById('dotToggle');

const opacityRange = document.getElementById('opacityRange');
const lineLengthRange = document.getElementById('lineLengthRange');
const lineThicknessRange = document.getElementById('lineThicknessRange');
const lineGapRange = document.getElementById('lineGapRange');
const dotSizeRange = document.getElementById('dotSizeRange');

const opacityValue = document.getElementById('opacityValue');
const lineLengthValue = document.getElementById('lineLengthValue');
const lineThicknessValue = document.getElementById('lineThicknessValue');
const lineGapValue = document.getElementById('lineGapValue');
const dotSizeValue = document.getElementById('dotSizeValue');

const closeBtn = document.getElementById('closeBtn');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');

let currentSettings = {
    enabled: true,
    showCross: true,
    showDot: true,
    opacity: 90,
    lineLength: 10,
    lineThickness: 2,
    lineGap: 4,
    dotSize: 3,
    color: '#FFFFFF'
};

let workingSettings = { ...currentSettings };

function normalizeColor(hex) {
    return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex.toUpperCase() : '#FFFFFF';
}

function clamp(value, min, max, fallback) {
    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
        return fallback;
    }

    return Math.min(max, Math.max(min, parsed));
}

function normalizeSettings(settings) {
    return {
        enabled: settings.enabled !== false,
        showCross: settings.showCross !== false,
        showDot: settings.showDot !== false,
        opacity: clamp(settings.opacity, 20, 100, 90),
        lineLength: clamp(settings.lineLength, 2, 28, 10),
        lineThickness: clamp(settings.lineThickness, 1, 8, 2),
        lineGap: clamp(settings.lineGap, 0, 20, 4),
        dotSize: clamp(settings.dotSize, 1, 12, 3),
        color: normalizeColor(settings.color)
    };
}

function hexToRgba(hex, alpha) {
    const clean = normalizeColor(hex).replace('#', '');
    const bigint = parseInt(clean, 16);

    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyCrosshair(settings) {
    const normalized = normalizeSettings(settings);
    const color = hexToRgba(normalized.color, normalized.opacity / 100);

    [crosshair, menuPreview].forEach(target => {
        target.style.setProperty('--color', color);
        target.style.setProperty('--line-length', `${normalized.lineLength}px`);
        target.style.setProperty('--line-thickness', `${normalized.lineThickness}px`);
        target.style.setProperty('--line-gap', `${normalized.lineGap}px`);
        target.style.setProperty('--dot-size', `${normalized.dotSize}px`);

        target.classList.toggle('show-cross', normalized.showCross);
        target.classList.toggle('show-dot', normalized.showDot);
    });
}

function syncInputs() {
    enabledToggle.checked = workingSettings.enabled;
    crossToggle.checked = workingSettings.showCross;
    dotToggle.checked = workingSettings.showDot;

    opacityRange.value = workingSettings.opacity;
    lineLengthRange.value = workingSettings.lineLength;
    lineThicknessRange.value = workingSettings.lineThickness;
    lineGapRange.value = workingSettings.lineGap;
    dotSizeRange.value = workingSettings.dotSize;

    opacityValue.textContent = `${workingSettings.opacity}%`;
    lineLengthValue.textContent = `${workingSettings.lineLength}`;
    lineThicknessValue.textContent = `${workingSettings.lineThickness}`;
    lineGapValue.textContent = `${workingSettings.lineGap}`;
    dotSizeValue.textContent = `${workingSettings.dotSize}`;

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === workingSettings.color);
    });
}

async function postNui(eventName, data = {}) {
    await fetch(`https://${resourceName}/${eventName}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json; charset=UTF-8'
        },
        body: JSON.stringify(data)
    });
}

function closeMenu() {
    menu.classList.remove('show');
}

applyCrosshair(currentSettings);

enabledToggle.addEventListener('change', () => {
    workingSettings.enabled = enabledToggle.checked;
});

crossToggle.addEventListener('change', () => {
    workingSettings.showCross = crossToggle.checked;
    applyCrosshair(workingSettings);
});

dotToggle.addEventListener('change', () => {
    workingSettings.showDot = dotToggle.checked;
    applyCrosshair(workingSettings);
});

opacityRange.addEventListener('input', () => {
    workingSettings.opacity = Number(opacityRange.value);
    opacityValue.textContent = `${workingSettings.opacity}%`;
    applyCrosshair(workingSettings);
});

lineLengthRange.addEventListener('input', () => {
    workingSettings.lineLength = Number(lineLengthRange.value);
    lineLengthValue.textContent = `${workingSettings.lineLength}`;
    applyCrosshair(workingSettings);
});

lineThicknessRange.addEventListener('input', () => {
    workingSettings.lineThickness = Number(lineThicknessRange.value);
    lineThicknessValue.textContent = `${workingSettings.lineThickness}`;
    applyCrosshair(workingSettings);
});

lineGapRange.addEventListener('input', () => {
    workingSettings.lineGap = Number(lineGapRange.value);
    lineGapValue.textContent = `${workingSettings.lineGap}`;
    applyCrosshair(workingSettings);
});

dotSizeRange.addEventListener('input', () => {
    workingSettings.dotSize = Number(dotSizeRange.value);
    dotSizeValue.textContent = `${workingSettings.dotSize}`;
    applyCrosshair(workingSettings);
});

document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        workingSettings.color = btn.dataset.color;
        applyCrosshair(workingSettings);
        syncInputs();
    });
});

closeBtn.addEventListener('click', async () => {
    workingSettings = { ...currentSettings };
    applyCrosshair(currentSettings);
    closeMenu();
    await postNui('closeMenu');
});

cancelBtn.addEventListener('click', async () => {
    workingSettings = { ...currentSettings };
    applyCrosshair(currentSettings);
    closeMenu();
    await postNui('closeMenu');
});

saveBtn.addEventListener('click', async () => {
    currentSettings = normalizeSettings(workingSettings);
    closeMenu();
    await postNui('saveSettings', currentSettings);
});

window.addEventListener('message', (event) => {
    const data = event.data;

    if (data.action === 'setCrosshair') {
        currentSettings = normalizeSettings(data.settings || {});
        workingSettings = { ...currentSettings };
        applyCrosshair(currentSettings);
        syncInputs();
    }

    if (data.action === 'setVisible') {
        crosshair.classList.toggle('hidden', !data.visible);
    }

    if (data.action === 'openMenu') {
        currentSettings = normalizeSettings(data.settings || {});
        workingSettings = { ...currentSettings };

        applyCrosshair(workingSettings);
        syncInputs();

        menu.classList.add('show');
        crosshair.classList.remove('hidden');
    }
});

document.addEventListener('keyup', async (event) => {
    if (event.key === 'Escape' && menu.classList.contains('show')) {
        workingSettings = { ...currentSettings };
        applyCrosshair(currentSettings);
        closeMenu();
        await postNui('closeMenu');
    }
});
