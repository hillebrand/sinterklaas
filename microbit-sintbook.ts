// SintBook – micro:bit (V1 en V2)
//
// In MakeCode (makecode.microbit.org):
// 1. Nieuw project > tandwiel > Uitbreidingen > "bluetooth" toevoegen
//    (MakeCode vraagt om "radio" te verwijderen: dat is goed).
// 2. Tandwiel > Projectinstellingen > "No Pairing Required" aanzetten > Opslaan.
// 3. Tabblad JavaScript, alles vervangen door deze code, en downloaden naar de micro:bit.
//    Op een Mac via een USB-hub mislukt het flashen soms; gebruik dan een pc zonder hub.
//
// Bediening:
//   Gele drukknop (power, 0,5 seconde vasthouden): S -> pin 0,  + -> 3V,  - -> GND
//   Knop A of B op de micro:bit: Enter
//
// Bij het opstarten verschijnt 1 seconde een vierkant, daarna blijven alle lampjes uit.
// Druk de gele knop niet in terwijl de micro:bit opstart.
// Event 9100: waarde 1 = power, waarde 2 = Enter.

let verbonden = false
let powerRust = 0
let powerSinds = 0
let laatstIngedrukt = 0
let powerVerstuurd = false
let enterVorig = false
const SINTBOOK = 9100
const VASTHOUDEN = 500    // ms dat de gele knop ingedrukt moet blijven
const HAPERING = 200      // korte onderbrekingen (wiebelend contact) tot zo lang negeren

basic.showIcon(IconNames.Square)
basic.pause(1000)
basic.clearScreen()

bluetooth.onBluetoothConnected(function () {
    verbonden = true
})
bluetooth.onBluetoothDisconnected(function () {
    verbonden = false
})

// De knopmodule heeft een eigen weerstand; de interne van de micro:bit uitzetten,
// anders blijft pin 0 op batterijen tussen aan en uit hangen.
pins.setPull(DigitalPin.P0, PinPullMode.PullNone)
basic.pause(300)
powerRust = pins.digitalReadPin(DigitalPin.P0)

basic.forever(function () {
    let nu = input.runningTime()

    // Power: gele knop 1 seconde vasthouden, korte haperingen tellen niet als loslaten
    if (pins.digitalReadPin(DigitalPin.P0) != powerRust) {
        if (powerSinds == 0) {
            powerSinds = nu
        }
        laatstIngedrukt = nu
    } else if (powerSinds != 0 && nu - laatstIngedrukt > HAPERING) {
        powerSinds = 0
        powerVerstuurd = false
    }
    if (powerSinds != 0 && !(powerVerstuurd) && laatstIngedrukt - powerSinds >= VASTHOUDEN) {
        if (verbonden) {
            control.raiseEvent(SINTBOOK, 1)
        }
        powerVerstuurd = true
    }

    // Enter: knop A of B (één keer per druk)
    let enterNu = input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B)
    if (enterNu && !(enterVorig) && verbonden) {
        control.raiseEvent(SINTBOOK, 2)
    }
    enterVorig = enterNu
    basic.pause(20)
})
