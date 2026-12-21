/**
 * Obrazki – bloczki z obrazkami dla dzieci 5–7 lat (Kowadłowa Burza)
 * Korzystają z bloczków zakładki Kuźnia.
 */
//% color="#E8890C" weight=99 icon="\uf03e" block="Obrazki"
namespace obrazki {
    let trwa = false

    /**
     * Daje kilof (budowanie) i miecz (gra)
     */
    //% block="🎒 narzędzia"
    export function narzedzia() {
        player.execute("give @s iron_pickaxe")
        player.execute("give @s diamond_sword")
    }

    /**
     * Gdy użyjesz żelaznego kilofa
     */
    //% block="⛏️ kilof"
    export function gdyKilof(handler: () => void) {
        player.onItemInteracted(IRON_PICKAXE, function () {
            if (trwa) return
            trwa = true
            handler()
            trwa = false
        })
    }

    /**
     * Gdy użyjesz diamentowego miecza
     */
    //% block="🗡️ miecz"
    export function gdyMiecz(handler: () => void) {
        player.onItemInteracted(DIAMOND_SWORD, function () {
            if (trwa) return
            trwa = true
            handler()
            trwa = false
        })
    }

    //% block="🏟️ arena"
    export function arena() {
        kuznia.zbudujArene()
    }

    //% block="🔮 kapsuła"
    export function kapsula() {
        kuznia.kapsula()
    }

    //% block="⚡ burza"
    export function burza() {
        kuznia.odliczanie(5)
    }

    //% block="🔨 kowadła 🐢"
    export function kowadlaWolno() {
        kuznia.deszcz(20, 4, 1)
    }

    //% block="🔨 kowadła 🐇"
    export function kowadlaSzybko() {
        kuznia.deszcz(30, 8, 2)
    }

    /**
     * Wygrana: napis i fajerwerki. Przegrana: napis.
     */
    //% block="🎆 koniec"
    export function koniec() {
        if (kuznia.przetrwal()) {
            kuznia.napis("BRAWO!", "")
            kuznia.fajerwerki()
        } else {
            kuznia.napis("JESZCZE RAZ!", "")
        }
        kuznia.koniec()
    }
}
