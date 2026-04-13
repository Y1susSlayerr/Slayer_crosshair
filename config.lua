Config = {}

Config.Command = 'mira'
Config.ResetCommand = 'mirareset'

Config.OnlyWhenArmed = true
Config.OnlyWhenAiming = false
Config.HideInVehicle = false
Config.HideOnPause = true

Config.Default = {
    enabled = true,
    style = 'dot',
    size = 24,
    opacity = 90,
    color = '#FFFFFF'
}

Config.Styles = {
    { id = 'dot', label = 'Punto' },
    { id = 'cross', label = 'Cruz' },
    { id = 'circle', label = 'Circulo' },
    { id = 'chevron', label = 'Chevron' },
    { id = 'tactical', label = 'Tactica' },
    { id = 'hollowdot', label = 'Punto hueco' }
}
