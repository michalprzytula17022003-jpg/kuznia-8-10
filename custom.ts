/**
 * Kuźnia – bloczki do mini-gry Kowadłowa Burza
 */
//% color="#8B4513" weight=100 icon="" block="Kuźnia"
namespace kuznia {
    let srodek: Position = null
    let zywy = false

    // gdy gracz zginie, gra o tym wie
    player.onDied(function () {
        zywy = false
    })


    // ===== pokaz zwycięstwa (ukryty) =====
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

    function p(x: number, y: number, z: number): Position {
        return positions.add(srodek, pos(x, y, z))
    }

    function wieza(x: number, z: number) {
        blocks.fill(GLOWSTONE, p(x, 0, z), p(x, 5, z), FillOperation.Replace)
        blocks.place(IRON_BLOCK, p(x, 6, z))
    }

    /**
     * Buduje Kuźnię Burzy wokół gracza
     */
    //% block="zbuduj arenę wokół mnie"
    export function zbudujArene() {
        srodek = player.position()
        blocks.fill(AIR, p(-21, 0, -21), p(21, 12, 21), FillOperation.Replace)
        blocks.fill(AIR, p(-21, 13, -21), p(21, 25, 21), FillOperation.Replace)
        blocks.fill(OBSIDIAN, p(-18, -1, -18), p(18, -1, 18), FillOperation.Replace)
        blocks.fill(STONE_BRICKS, p(-16, -1, -16), p(16, -1, 16), FillOperation.Replace)
        blocks.fill(GOLD_BLOCK, p(-1, -1, -1), p(1, -1, 1), FillOperation.Replace)
        blocks.fill(STONE_BRICKS, p(-17, 0, -17), p(17, 3, 17), FillOperation.Replace)
        blocks.fill(AIR, p(-16, 0, -16), p(16, 3, 16), FillOperation.Replace)
        wieza(-17, -17)
        wieza(17, -17)
        wieza(-17, 17)
        wieza(17, 17)
        blocks.fill(STONE_BRICKS, p(-2, 3, -20), p(2, 3, -18), FillOperation.Replace)
        player.execute("gamerule dofiretick false")
        player.execute("difficulty peaceful")
    }

    /**
     * Sprząta arenę, stawia szklaną kapsułę i zamyka w niej gracza
     */
    //% block="szklana kapsuła startowa"
    export function kapsula() {
        blocks.fill(AIR, p(-16, 0, -16), p(16, 16, 16), FillOperation.Replace)
        blocks.fill(GLASS, p(-2, 17, -2), p(2, 21, 2), FillOperation.Replace)
        blocks.fill(AIR, p(-1, 18, -1), p(1, 20, 1), FillOperation.Replace)
        player.teleport(p(0, 18, 0))
        mobs.execute(mobs.target(LOCAL_PLAYER), p(0, 4, -19), "spawnpoint @s ~ ~ ~")
        gameplay.setGameMode(SURVIVAL, mobs.target(LOCAL_PLAYER))
        player.execute("weather thunder")
    }

    /**
     * Odlicza sekundy, a pioruny biją w wieże
     */
    //% block="odliczanie od $od z piorunami"
    //% od.defl=10
    export function odliczanie(od: number) {
        for (let i = od; i > 0; i--) {
            gameplay.title(mobs.target(LOCAL_PLAYER), "" + i, "Przygotuj się!")
            mobs.spawn(LIGHTNING_BOLT, p(-17, 7, -17))
            mobs.spawn(LIGHTNING_BOLT, p(17, 7, -17))
            mobs.spawn(LIGHTNING_BOLT, p(-17, 7, 17))
            mobs.spawn(LIGHTNING_BOLT, p(17, 7, 17))
            loops.pause(1000)
        }
        gameplay.title(mobs.target(LOCAL_PLAYER), "START!", "Uciekaj przed kowadłami!")
    }

    /**
     * Kapsuła znika, z nieba lecą kowadła; spadnięte kowadła znikają
     */
    //% block="deszcz kowadeł|czas (sekundy) $sekundy|kowadeł w fali $ile|fal na sekundę $fale"
    //% sekundy.defl=30 ile.defl=8 fale.defl=2
    export function deszcz(sekundy: number, ile: number, fale: number) {
        blocks.fill(AIR, p(-2, 17, -2), p(2, 21, 2), FillOperation.Replace)
        player.teleport(p(0, 0, 0))
        zywy = true
        let s = 0
        while (s < sekundy && zywy) {
            for (let f = 0; f < fale; f++) {
                for (let k = 0; k < ile; k++) {
                    blocks.place(ANVIL, randpos(p(-16, 11, -16), p(16, 11, 16)))
                }
                loops.pause(1000 / fale)
            }
            blocks.fill(AIR, p(-16, 0, -16), p(16, 2, 16), FillOperation.Replace)
            s += 1
            player.execute("title @s actionbar Przetrwaj jeszcze: " + (sekundy - s) + " s")
        }
    }

    /**
     * Prawda, jeśli gracz przeżył deszcz kowadeł
     */
    //% block="gracz przetrwał"
    export function przetrwal(): boolean {
        return zywy
    }

    /**
     * Duży napis na środku ekranu
     */
    //% block="pokaż napis $tytul|mały napis $podpis"
    //% tytul.defl="PRZETRWAŁEŚ!" podpis.defl="Mistrz Kuźni"
    export function napis(tytul: string, podpis: string) {
        gameplay.title(mobs.target(LOCAL_PLAYER), tytul, podpis)
    }

    /**
     * Wielkie fajerwerki nad areną
     */
    //% block="fajerwerki"
    export function fajerwerki() {
        pokazWszystko()
    }

    /**
     * Czyste niebo i tryb kreatywny
     */
    //% block="koniec gry"
    export function koniec() {
        player.execute("weather clear")
        gameplay.setGameMode(CREATIVE, mobs.target(LOCAL_PLAYER))
    }
}
