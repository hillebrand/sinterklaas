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

let verbonden = false
let powerRust = 0
let powerSinds = 0
let powerVerstuurd = false

bluetooth.startUartService()
// Kort hartje bij het opstarten: zo zie je dat dit programma draait.
basic.showIcon(IconNames.Heart)
basic.pause(1000)
basic.clearScreen()

bluetooth.onBluetoothConnected(function () {
    verbonden = true
    basic.showIcon(IconNames.Yes)
    basic.pause(600)
    basic.clearScreen()
})

bluetooth.onBluetoothDisconnected(function () {
    verbonden = false
    basic.showIcon(IconNames.No)
    basic.pause(600)
    basic.clearScreen()
})

// Enter: knop A of B
function enter() {
    if (verbonden) {
        bluetooth.uartWriteLine("E")
    }
}
input.onButtonPressed(Button.A, function () {
    enter()
})
input.onButtonPressed(Button.B, function () {
    enter()
})

basic.pause(300)
powerRust = pins.digitalReadPin(DigitalPin.P0)

// Power: gele knop 1 seconde vasthouden
basic.forever(function () {
    let p = pins.digitalReadPin(DigitalPin.P0)
    if (p != powerRust) {
        if (powerSinds == 0) {
            powerSinds = input.runningTime()
        }
        if (!(powerVerstuurd) && input.runningTime() - powerSinds >= 1000) {
            if (verbonden) {
                bluetooth.uartWriteLine("P")
            }
            powerVerstuurd = true
        }
    } else {
        powerSinds = 0
        powerVerstuurd = false
    }
    basic.pause(20)
})
