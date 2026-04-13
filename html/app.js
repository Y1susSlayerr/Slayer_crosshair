const resourceName = typeof GetParentResourceName === 'function'
    ? GetParentResourceName()
    : 'slayer_crosshair';

const menu = document.getElementById('menu');
const crosshair = document.getElementById('crosshair');
const menuPreview = document.getElementById('menuPreview');
const styleGrid = document.getElementById('styleGrid');

const sizeRange = document.getElementById('sizeRange');
const opacityRange = document.getElementById('opacityRange');
const sizeValue = document.getElementById('sizeValue');
const opacityValue = document.getElementById('opacityValue');
const enabledToggle = document.getElementById('enabledToggle');

const closeBtn = document.getElementById('closeBtn');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');

let currentSettings = {
    enabled: true,
    style: 'dot',
    size: 24,
    opacity: 90,
    color: '#FFFFFF'
};

let workingSettings = { ...currentSettings };

const styleDescriptions = {
    dot: 'Punto simple',
    cross: 'Cruz clasica',
    circle: 'Anillo',
    chevron: 'Forma en V',
    tactical: 'Segmentada',
    hollowdot: 'Punto hueco'
};

const validStyleIds = new Set(Object.keys(styleDescriptions));

function normalizeStyle(styleId) {
    return validStyleIds.has(styleId) ? styleId : 'dot';
}

function normalizeColor(hex) {
    return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex.toUpperCase() : '#FFFFFF';
}

function buildCrosshairMarkup() {
    return `
        <div class="ch dot"></div>

        <div class="ch cross">
            <span class="line vertical"></span>
            <span class="line horizontal"></span>
        </div>

        <div class="ch circle"></div>

        <div class="ch chevron">
            <span class="arm left"></span>
            <span class="arm right"></span>
        </div>

        <div class="ch tactical">
            <span class="seg top"></span>
            <span class="seg right"></span>
            <span class="seg bottom"></span>
            <span class="seg left"></span>
            <span class="core"></span>
        </div>

        <div class="ch hollowdot">
            <span class="ring"></span>
            <span class="core"></span>
        </div>
    `;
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
    const style = normalizeStyle(settings.style);
    const clampedSize = Math.min(50, Math.max(14, Number(settings.size) || 24));
    const clampedOpacity = Math.min(100, Math.max(20, Number(settings.opacity) || 90));
    const color = normalizeColor(settings.color);

    crosshair.className = '';
    crosshair.classList.add(`style-${style}`);
    menuPreview.className = 'menu-preview';
    menuPreview.classList.add(`style-${style}`);

    crosshair.style.setProperty('--size', `${clampedSize}px`);
    crosshair.style.setProperty('--color', hexToRgba(color, clampedOpacity / 100));
    menuPreview.style.setProperty('--size', `${clampedSize}px`);
    menuPreview.style.setProperty('--color', hexToRgba(color, clampedOpacity / 100));
}

function syncInputs() {
    sizeRange.value = workingSettings.size;
    opacityRange.value = workingSettings.opacity;
    enabledToggle.checked = workingSettings.enabled;

    sizeValue.textContent = `${workingSettings.size}`;
    opacityValue.textContent = `${workingSettings.opacity}%`;

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === workingSettings.color);
    });

    document.querySelectorAll('.style-card').forEach(card => {
        card.classList.toggle('active', card.dataset.style === workingSettings.style);
    });
}

function buildStyleGrid(styles) {
    styleGrid.innerHTML = '';

    const normalizedStyles = Array.isArray(styles)
        ? styles
        : Object.values(styles || {});

    normalizedStyles.forEach(style => {
        const card = document.createElement('div');
        card.className = 'style-card';
        card.dataset.style = style.id;

        card.innerHTML = `
            <div class="style-preview style-${style.id}">
                ${buildCrosshairMarkup()}
            </div>
            <div class="title">${style.label}</div>
            <div class="subtitle">${styleDescriptions[style.id] || 'Mira personalizada'}</div>
        `;

        card.addEventListener('click', () => {
            workingSettings.style = style.id;
            applyCrosshair(workingSettings);
            syncInputs();
        });

        styleGrid.appendChild(card);
    });

    syncInputs();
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

crosshair.innerHTML = buildCrosshairMarkup();
menuPreview.innerHTML = buildCrosshairMarkup();
applyCrosshair(currentSettings);

sizeRange.addEventListener('input', () => {
    workingSettings.size = Number(sizeRange.value);
    sizeValue.textContent = `${workingSettings.size}`;
    applyCrosshair(workingSettings);
});

opacityRange.addEventListener('input', () => {
    workingSettings.opacity = Number(opacityRange.value);
    opacityValue.textContent = `${workingSettings.opacity}%`;
    applyCrosshair(workingSettings);
});

enabledToggle.addEventListener('change', () => {
    workingSettings.enabled = enabledToggle.checked;
});

document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        workingSettings.color = btn.dataset.color;
        applyCrosshair(workingSettings);
        syncInputs();
    });
});

closeBtn.addEventListener('click', async () => {
    applyCrosshair(currentSettings);
    closeMenu();
    await postNui('closeMenu');
});

cancelBtn.addEventListener('click', async () => {
    applyCrosshair(currentSettings);
    closeMenu();
    await postNui('closeMenu');
});

saveBtn.addEventListener('click', async () => {
    currentSettings = { ...workingSettings };
    closeMenu();
    await postNui('saveSettings', currentSettings);
});

window.addEventListener('message', (event) => {
    const data = event.data;

    if (data.action === 'setCrosshair') {
        currentSettings = { ...data.settings };
        workingSettings = { ...data.settings };
        applyCrosshair(currentSettings);
        syncInputs();
    }

    if (data.action === 'setVisible') {
        crosshair.classList.toggle('hidden', !data.visible);
    }

    if (data.action === 'openMenu') {
        currentSettings = { ...data.settings };
        workingSettings = { ...data.settings };

        buildStyleGrid(data.styles || []);
        applyCrosshair(workingSettings);
        syncInputs();

        menu.classList.add('show');
        crosshair.classList.remove('hidden');
    }
});

document.addEventListener('keyup', async (event) => {
    if (event.key === 'Escape' && menu.classList.contains('show')) {
        applyCrosshair(currentSettings);
        closeMenu();
        await postNui('closeMenu');
    }
});
