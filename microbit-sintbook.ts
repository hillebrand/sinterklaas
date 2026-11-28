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
//   Gele drukknop (power, 1 seconde vasthouden): S -> pin 0,  + -> 3V,  - -> GND
//   Knop A of B op de micro:bit: Enter
//
// Bij het opstarten verschijnt 1 seconde een hartje, daarna blijven alle lampjes uit.
// Druk de gele knop niet in terwijl de micro:bit opstart.
// Event 9100: waarde 1 = power, waarde 2 = Enter.

let verbonden = false
let powerRust = 0
let powerSinds = 0
let powerVerstuurd = false
let enterVorig = false
const SINTBOOK = 9100

basic.showIcon(IconNames.Heart)
basic.pause(1000)
basic.clearScreen()

bluetooth.onBluetoothConnected(function () {
    verbonden = true
})
bluetooth.onBluetoothDisconnected(function () {
    verbonden = false
})

basic.pause(300)
powerRust = pins.digitalReadPin(DigitalPin.P0)

basic.forever(function () {
    // Power: gele knop 1 seconde vasthouden
    if (pins.digitalReadPin(DigitalPin.P0) != powerRust) {
        if (powerSinds == 0) {
            powerSinds = input.runningTime()
        }
        if (!(powerVerstuurd) && input.runningTime() - powerSinds >= 1000) {
            if (verbonden) {
                control.raiseEvent(SINTBOOK, 1)
            }
            powerVerstuurd = true
        }
    } else {
        powerSinds = 0
        powerVerstuurd = false
    }

    // Enter: knop A of B (één keer per druk)
    let enterNu = input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B)
    if (enterNu && !(enterVorig) && verbonden) {
        control.raiseEvent(SINTBOOK, 2)
    }
    enterVorig = enterNu
    basic.pause(30)
})
