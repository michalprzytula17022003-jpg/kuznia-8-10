/**
 * Zwycięstwo – kolorowe fajerwerki w kształtach i deszcz diamentów
 */
enum KsztaltFajerwerku {
    //% block="kula"
    Kula = 0,
    //% block="pierścień"
    Pierscien = 1,
    //% block="gwiazda"
    Gwiazda = 2,
    //% block="serce"
    Serce = 3
}

enum KolorFajerwerku {
    //% block="czerwony"
    Czerwony = 0,
    //% block="pomarańczowy"
    Pomaranczowy = 1,
    //% block="złoty"
    Zloty = 2,
    //% block="zielony"
    Zielony = 3,
    //% block="niebieski"
    Niebieski = 4,
    //% block="fioletowy"
    Fioletowy = 5,
    //% block="biały"
    Bialy = 6
}

//% color="#C2185B" weight=98 icon="\uf091" block="Zwycięstwo"
namespace zwyciestwo {
    // ===== silnik pokazu (bez bloczków) =====
    function cmd(at: Position, c: string) {
        mobs.execute(mobs.target(LOCAL_PLAYER), at, c)
    }

    function f(v: number): string {
        return "" + Math.round(v * 10) / 10
    }

    function czastka(kolor: number): string {
        switch (kolor) {
            case 0: return "minecraft:heart_particle"
            case 1: return "minecraft:basic_flame_particle"
            case 2: return "minecraft:totem_particle"
            case 3: return "minecraft:villager_happy"
            case 4: return "minecraft:blue_flame_particle"
            case 5: return "minecraft:basic_portal_particle"
            default: return "minecraft:endrod"
        }
    }

    // punkty kształtu wokół środka wybuchu, promień ok. 5 bloków
    function punkty(ksztalt: number): number[][] {
        let w: number[][] = []
        if (ksztalt == 0) {
            const n = 36
            for (let i = 0; i < n; i++) {
                const y = 1 - 2 * (i + 0.5) / n
                const r = Math.sqrt(1 - y * y)
                const t = i * 2.4
                w.push([Math.cos(t) * r * 5, y * 5, Math.sin(t) * r * 5])
            }
        } else if (ksztalt == 1) {
            for (let i = 0; i < 28; i++) {
                const t = i * 2 * Math.PI / 28
                w.push([Math.cos(t) * 5, Math.sin(t) * 5, 0])
            }
        } else if (ksztalt == 2) {
            for (let k = 0; k < 10; k++) {
                const r1 = k % 2 == 0 ? 5.5 : 2.2
                const r2 = k % 2 == 0 ? 2.2 : 5.5
                const a1 = Math.PI / 2 + k * Math.PI / 5
                const a2 = Math.PI / 2 + (k + 1) * Math.PI / 5
                for (let s = 0; s < 3; s++) {
                    const u = s / 3
                    const x = Math.cos(a1) * r1 * (1 - u) + Math.cos(a2) * r2 * u
                    const y = Math.sin(a1) * r1 * (1 - u) + Math.sin(a2) * r2 * u
                    w.push([x, y, 0])
                }
            }
        } else {
            for (let i = 0; i < 30; i++) {
                const t = i * 2 * Math.PI / 30
                const s = Math.sin(t)
                const x = 16 * s * s * s / 3.2
                const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 3.2
                w.push([x, y, 0])
            }
        }
        return w
    }

    function wybuch(ksztalt: number, kolor: number) {
        const dol = positions.add(player.position(), pos(randint(-8, 8), 0, randint(-8, 8)))
        const gora = positions.add(dol, pos(0, 16, 0))
        cmd(dol, "summon fireworks_rocket ~ ~ ~")
        cmd(dol, "playsound firework.launch @a ~ ~ ~")
        loops.pause(900)
        cmd(gora, "playsound firework.large_blast @a ~ ~ ~ 4")
        const c = czastka(kolor)
        for (const q of punkty(ksztalt)) {
            cmd(gora, "particle " + c + " ~" + f(q[0]) + " ~" + f(q[1]) + " ~" + f(q[2]))
        }
        cmd(gora, "particle minecraft:totem_particle ~ ~ ~")
        loops.pause(250)
        cmd(gora, "playsound firework.twinkle @a ~ ~ ~ 4")
    }

    // podajniki w niebie strzelają diamentami w dół
    function diamenty(ile: number) {
        const c = positions.add(player.position(), pos(0, 14, 0))
        const m = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]
        for (const q of m) {
            cmd(c, "setblock ~" + q[0] + " ~ ~" + q[1] + " dropper")
            cmd(c, "replaceitem block ~" + q[0] + " ~ ~" + q[1] + " slot.container 0 diamond " + ile)
        }
        for (let i = 0; i < ile; i++) {
            for (const q of m) cmd(c, "setblock ~" + q[0] + " ~1 ~" + q[1] + " redstone_block")
            loops.pause(250)
            for (const q of m) cmd(c, "setblock ~" + q[0] + " ~1 ~" + q[1] + " air")
            loops.pause(250)
        }
        for (const q of m) cmd(c, "setblock ~" + q[0] + " ~ ~" + q[1] + " air")
    }

    function pokazWszystko() {
        player.execute("weather clear")
        for (let i = 0; i < 12; i++) {
            wybuch(randint(0, 3), randint(0, 6))
        }
        diamenty(5)
    }

    /**
     * Jeden fajerwerk: wybierz kształt i kolor
     */
    //% block="fajerwerk $ksztalt kolor $kolor"
    export function fajerwerk(ksztalt: KsztaltFajerwerku, kolor: KolorFajerwerku) {
        wybuch(ksztalt, kolor)
    }

    /**
     * 12 fajerwerków w losowych kształtach i kolorach
     */
    //% block="wielkie fajerwerki"
    export function wielkieFajerwerki() {
        player.execute("weather clear")
        for (let i = 0; i < 12; i++) {
            wybuch(randint(0, 3), randint(0, 6))
        }
    }

    /**
     * Z nieba sypią się diamenty
     */
    //% block="deszcz diamentów"
    export function deszczDiamentow() {
        diamenty(5)
    }

    /**
     * Wielkie fajerwerki, a na koniec deszcz diamentów
     */
    //% block="pokaz zwycięstwa"
    export function pokaz() {
        pokazWszystko()
    }
}
