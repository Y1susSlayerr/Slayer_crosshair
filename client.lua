local QBCore = exports['qb-core']:GetCoreObject()

local RESOURCE_NAME = GetCurrentResourceName()
local KVP_KEY = RESOURCE_NAME .. '_settings'

local menuOpen = false
local currentSettings = {}

local validStyles = {}
for _, style in ipairs(Config.Styles) do
    validStyles[style.id] = true
end

local function copyTable(tbl)
    local newTbl = {}
    for k, v in pairs(tbl) do
        newTbl[k] = v
    end
    return newTbl
end

local function notify(msg, ntype)
    if QBCore and QBCore.Functions and QBCore.Functions.Notify then
        QBCore.Functions.Notify(msg, ntype or 'primary')
    else
        print(('[%s] %s'):format(RESOURCE_NAME, msg))
    end
end

local function normalizeSettings(data)
    local normalized = copyTable(Config.Default)

    if type(data) == 'table' then
        normalized.enabled = data.enabled ~= false

        local parsedStyle = type(data.style) == 'string' and data.style or Config.Default.style
        normalized.style = validStyles[parsedStyle] and parsedStyle or Config.Default.style

        local parsedSize = tonumber(data.size) or Config.Default.size
        normalized.size = math.floor(math.max(14, math.min(50, parsedSize)))

        local parsedOpacity = tonumber(data.opacity) or Config.Default.opacity
        normalized.opacity = math.floor(math.max(20, math.min(100, parsedOpacity)))

        local parsedColor = type(data.color) == 'string' and data.color or Config.Default.color
        if not parsedColor:match('^#%x%x%x%x%x%x$') then
            parsedColor = Config.Default.color
        end
        normalized.color = parsedColor
    end

    return normalized
end

local function saveSettings()
    SetResourceKvp(KVP_KEY, json.encode(currentSettings))
end

local function loadSettings()
    local raw = GetResourceKvpString(KVP_KEY)

    if raw then
        local decoded = json.decode(raw)
        currentSettings = normalizeSettings(decoded)
    else
        currentSettings = copyTable(Config.Default)
    end
end

local function sendCrosshairSettings()
    SendNUIMessage({
        action = 'setCrosshair',
        settings = currentSettings
    })
end

local function openMenu()
    menuOpen = true
    SetNuiFocus(true, true)

    SendNUIMessage({
        action = 'openMenu',
        settings = currentSettings,
        styles = Config.Styles
    })
end

local function closeMenu()
    menuOpen = false
    SetNuiFocus(false, false)
end

RegisterNetEvent('slayer_crosshair:client:openMenu', function()
    openMenu()
end)

RegisterNetEvent('slayer_crosshair:client:resetCrosshair', function()
    currentSettings = copyTable(Config.Default)
    saveSettings()
    sendCrosshairSettings()
    notify('Mira restablecida', 'success')
end)

RegisterNUICallback('saveSettings', function(data, cb)
    currentSettings = normalizeSettings(data)
    saveSettings()
    sendCrosshairSettings()
    closeMenu()
    notify('Mira actualizada', 'success')
    cb('ok')
end)

RegisterNUICallback('closeMenu', function(_, cb)
    closeMenu()
    cb('ok')
end)

CreateThread(function()
    loadSettings()
    Wait(500)
    sendCrosshairSettings()
end)

CreateThread(function()
    local lastVisible = nil

    while true do
        local ped = PlayerPedId()
        local weapon = GetSelectedPedWeapon(ped)
        local hasWeapon = weapon ~= `WEAPON_UNARMED`
        local visible = false

        if menuOpen then
            visible = false
        elseif currentSettings.enabled then
            visible = true

            if Config.OnlyWhenArmed then
                visible = hasWeapon
            end

            if Config.OnlyWhenAiming then
                visible = visible and IsPlayerFreeAiming(PlayerId())
            end

            if Config.HideInVehicle and IsPedInAnyVehicle(ped, false) then
                visible = false
            end

            if IsEntityDead(ped) then
                visible = false
            end

            if Config.HideOnPause and IsPauseMenuActive() then
                visible = false
            end
        end

        if visible then
            HideHudComponentThisFrame(14)
        end

        if visible ~= lastVisible then
            SendNUIMessage({
                action = 'setVisible',
                visible = visible
            })
            lastVisible = visible
        end

        Wait(0)
    end
end)
