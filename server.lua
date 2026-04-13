local QBCore = exports['qb-core']:GetCoreObject()

QBCore.Commands.Add(Config.Command, 'Abrir selector de miras', {}, false, function(source)
    TriggerClientEvent('slayer_crosshair:client:openMenu', source)
end)

QBCore.Commands.Add(Config.ResetCommand, 'Restablecer la mira por defecto', {}, false, function(source)
    TriggerClientEvent('slayer_crosshair:client:resetCrosshair', source)
end)
