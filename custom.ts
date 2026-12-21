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
        zwyciestwo.pokaz()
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
