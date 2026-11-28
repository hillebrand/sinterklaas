// SintBook – micro:bit (V1 en V2)
//
// In MakeCode (makecode.microbit.org):
// 1. Nieuw project > tandwiel > Extensies > "bluetooth" toevoegen
//    (MakeCode vraagt om "radio" te verwijderen: dat is goed).
// 2. Tandwiel > Projectinstellingen > "No Pairing Required" aanzetten > Opslaan.
// 3. Tabblad JavaScript, alles vervangen door deze code, en downloaden naar de micro:bit.
//
// Aansluiten (krokodillenklemmen):
//   Aanraakmodule (power):  S -> pin 0,  + -> 3V,  - -> GND
//   Drukknop (Enter):       S -> pin 1,  + -> 3V,  - -> GND
//
// De code meet bij het opstarten de ruststand van beide modules en reageert op elke
// afwijking daarvan. Raak de modules dus niet aan terwijl de micro:bit opstart.

let verbonden = false
let powerRust = 0
let enterRust = 0
let enterVorig = 0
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

basic.pause(300)
powerRust = pins.digitalReadPin(DigitalPin.P0)
enterRust = pins.digitalReadPin(DigitalPin.P1)
enterVorig = enterRust

basic.forever(function () {
    // Power: 1 seconde vasthouden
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

    // Enter: bij elke druk één keer, met ontdendering
    let e = pins.digitalReadPin(DigitalPin.P1)
    if (e != enterVorig) {
        basic.pause(30)
        if (pins.digitalReadPin(DigitalPin.P1) == e) {
            enterVorig = e
            if (e != enterRust && verbonden) {
                bluetooth.uartWriteLine("E")
            }
        }
    }
    basic.pause(20)
})
