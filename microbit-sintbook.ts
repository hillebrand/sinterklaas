// SintBook – micro:bit (V1 en V2)
//
// In MakeCode (makecode.microbit.org):
// 1. Nieuw project > tandwiel > Uitbreidingen > "bluetooth" toevoegen
//    (MakeCode vraagt om "radio" te verwijderen: dat is goed).
// 2. Tandwiel > Projectinstellingen > "No Pairing Required" aanzetten > Opslaan.
// 3. Tabblad JavaScript, alles vervangen door deze code, en downloaden naar de micro:bit.
//
// Bediening:
//   Gele drukknop (power, 1 seconde vasthouden): S -> pin 0,  + -> 3V,  - -> GND
//   Knop A of B op de micro:bit: Enter
//
// De code meet bij het opstarten de ruststand van de gele knop en reageert op elke
// afwijking daarvan. Druk de knop dus niet in terwijl de micro:bit opstart.
// Lampjes ter controle:
//   midden          = telefoon verbonden
//   linksboven      = gele knop wordt gezien
//   rechtsboven     = power is naar de telefoon verstuurd
//   rechtsonder     = knop A of B ingedrukt

let verbonden = false
let powerRust = 0
let powerSinds = 0
let powerVerstuurd = false
let enterVorig = false

// Zuinig voor de micro:bit V1: geen pauzes in handlers, alles in één lus.
// Geen UART (te zwaar voor de V1): de knoppen gaan als micro:bit-events naar de telefoon.
// Event 9100: waarde 1 = power, waarde 2 = Enter.
const SINTBOOK = 9100
basic.showIcon(IconNames.Heart)
basic.pause(1000)
basic.clearScreen()

bluetooth.onBluetoothConnected(function () {
    verbonden = true
    led.plot(2, 2)
})
bluetooth.onBluetoothDisconnected(function () {
    verbonden = false
    led.unplot(2, 2)
})

basic.pause(300)
powerRust = pins.digitalReadPin(DigitalPin.P0)

basic.forever(function () {
    // Power: gele knop 1 seconde vasthouden
    if (pins.digitalReadPin(DigitalPin.P0) != powerRust) {
        led.plot(0, 0)
        if (powerSinds == 0) {
            powerSinds = input.runningTime()
        }
        if (!(powerVerstuurd) && input.runningTime() - powerSinds >= 1000) {
            if (verbonden) {
                control.raiseEvent(SINTBOOK, 1)
                led.plot(4, 0)
            }
            powerVerstuurd = true
        }
    } else {
        led.unplot(0, 0)
        led.unplot(4, 0)
        powerSinds = 0
        powerVerstuurd = false
    }

    // Enter: knop A of B (één keer per druk)
    let enterNu = input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B)
    if (enterNu && !(enterVorig) && verbonden) {
        control.raiseEvent(SINTBOOK, 2)
    }
    if (enterNu) {
        led.plot(4, 4)
    } else {
        led.unplot(4, 4)
    }
    enterVorig = enterNu
    basic.pause(30)
})
