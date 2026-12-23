// Kowadłowa Burza 8–10 | 2.0.0 | Minecraft Education
/**
 * Kuźnia – bloczki do mini-gry Kowadłowa Burza
 */
//% color="#8B4513" weight=100 icon="\uf0e3" block="Kuźnia"
namespace kuznia {
    // ===== stan gry =====
    const piosenka = "record.pigstep"
    let srodek: Position = null
    let zywy = false
    let wGrze = false // od kapsuły do końca gry
    let przerwij = false // runda ma się szybko skończyć: nowa arena albo nowa gra
    let brak = false // runda nie ruszyła, bo nie ma jeszcze areny
    let buduje = false
    let bezPakietu = false
    let startRundy = 0

    player.onDied(function () {
        zywy = false
    })

    // ===== pomocnicze =====
    function xyz(x: number, y: number, z: number): string {
        return (srodek.getValue(Axis.X) + x) + " " + (srodek.getValue(Axis.Y) + y) + " " + (srodek.getValue(Axis.Z) + z)
    }
    function p(x: number, y: number, z: number): Position {
        return positions.add(srodek, pos(x, y, z))
    }
    function bryla(x: number, y: number, z: number, a: number, b: number, c: number, m: string) {
        player.execute("fill " + xyz(x, y, z) + " " + xyz(a, b, c) + " " + m)
    }
    function klocek(x: number, y: number, z: number, m: string) {
        player.execute("setblock " + xyz(x, y, z) + " " + m)
    }
    function zegar(): number {
        return gameplay.timeQuery(TimeQuery.GameTime)
    }
    // Czeka do chwili t (w tikach gry). Przerwana runda nie czeka.
    function doChwili(t: number) {
        while (zegar() < t && !przerwij) loops.pause(50)
    }
    function duzyNapis(tytul: string, opis: string) {
        gameplay.title(mobs.target(LOCAL_PLAYER), tytul, opis)
    }
    function dzwiek(nazwa: string) {
        player.execute("playsound " + nazwa + " @s")
    }
    function muzyka(gra: boolean) {
        player.execute("stopsound @a " + piosenka)
        if (gra) player.execute("playsound " + piosenka + " @a " + xyz(0, 3, 0) + " 4 1")
    }
    function nieGraj(): boolean {
        return przerwij || brak || !wGrze
    }
    function granice(v: number, min: number, max: number): number {
        return Math.max(min, Math.min(max, Math.floor(v)))
    }
    // Gracz stoi na starej arenie albo tuż obok, więc odnawiamy ją w tym samym miejscu.
    function obok(tu: Position): boolean {
        if (!srodek) return false
        const dx = tu.getValue(Axis.X) - srodek.getValue(Axis.X)
        const dy = tu.getValue(Axis.Y) - srodek.getValue(Axis.Y)
        const dz = tu.getValue(Axis.Z) - srodek.getValue(Axis.Z)
        return Math.abs(dx) <= 30 && Math.abs(dz) <= 30 && dy >= -3 && dy <= 25
    }

    // ===== arena: Kuźnia Burzy =====
    function budujMape() {
        // teren
        bryla(-23, 0, -23, 23, 12, 23, "air")
        bryla(-23, 13, -23, 23, 26, 23, "air")
        bryla(-23, -2, -23, 23, -2, 23, "polished_blackstone")
        bryla(-23, -1, -23, 23, -1, 23, "polished_blackstone_bricks")
        // fosa z lawą wokół murów
        bryla(-19, -1, -19, 19, -1, 19, "lava")
        bryla(-18, -1, -18, 18, -1, 18, "polished_blackstone")
        // posadzka: jasne płyty, ciemne fugi co 8 bloków, złoty środek
        bryla(-16, -1, -16, 16, -1, 16, "polished_andesite")
        for (let k = -16; k <= 16; k += 8) {
            bryla(k, -1, -16, k, -1, 16, "polished_deepslate")
            bryla(-16, -1, k, 16, -1, k, "polished_deepslate")
        }
        bryla(-2, -1, -2, 2, -1, 2, "chiseled_polished_blackstone")
        bryla(-1, -1, -1, 1, -1, 1, "gold_block")
        // mury: 5 bloków, ciemniejszy wieniec u góry
        bryla(-17, 0, -17, 17, 4, 17, "polished_blackstone_bricks")
        bryla(-17, 4, -17, 17, 4, 17, "polished_blackstone")
        bryla(-16, 0, -16, 16, 4, 16, "air")
        // filary co 6 bloków wystają nad mur, w każdym świeci lampa
        for (let k = -12; k <= 12; k += 6) {
            bryla(k, 0, -17, k, 5, -17, "chiseled_polished_blackstone")
            bryla(k, 0, 17, k, 5, 17, "chiseled_polished_blackstone")
            bryla(-17, 0, k, -17, 5, k, "chiseled_polished_blackstone")
            bryla(17, 0, k, 17, 5, k, "chiseled_polished_blackstone")
        }
        bryla(-17, 3, -17, 17, 3, -17, "shroomlight 0 replace chiseled_polished_blackstone -1")
        bryla(-17, 3, 17, 17, 3, 17, "shroomlight 0 replace chiseled_polished_blackstone -1")
        bryla(-17, 3, -17, -17, 3, 17, "shroomlight 0 replace chiseled_polished_blackstone -1")
        bryla(17, 3, -17, 17, 3, 17, "shroomlight 0 replace chiseled_polished_blackstone -1")
        // wieże burzowe z piorunochronami
        for (let i = 0; i < 4; i++) {
            const x = i % 2 == 0 ? -17 : 17
            const z = i < 2 ? -17 : 17
            bryla(x - 1, 0, z - 1, x + 1, 8, z + 1, "polished_blackstone_bricks")
            bryla(x - 1, 6, z - 1, x + 1, 6, z + 1, "shroomlight")
            klocek(x, 9, z, "lightning_rod")
            klocek(x < 0 ? -22 : 22, 0, z < 0 ? -22 : 22, "campfire")
        }
        // balkon widzów nad fosą, tu wracasz po przegranej
        bryla(-3, 4, -22, 3, 4, -18, "polished_blackstone_bricks")
        bryla(-3, 5, -22, 3, 5, -22, "iron_bars")
        bryla(-3, 5, -22, -3, 5, -18, "iron_bars")
        bryla(3, 5, -22, 3, 5, -18, "iron_bars")
        klocek(-3, 6, -22, "lantern")
        klocek(3, 6, -22, "lantern")
        player.execute("gamerule dofiretick false")
        player.execute("gamerule doweathercycle false")
        player.execute("difficulty peaceful")
        player.execute("time set day")
        player.execute("weather clear")
        player.execute("spawnpoint @s " + xyz(0.5, 5, -19.5))
    }

    function arenaWokol(potem: string) {
        if (wGrze) {
            // Runda trwa: kończymy ją, żeby nowa arena nie mieszała się z kowadłami.
            przerwij = true
            duzyNapis("Stop!", "Kończę rundę")
            const t = zegar() + 100
            while (wGrze && zegar() < t) loops.pause(100)
        }
        while (buduje) loops.pause(100)
        buduje = true
        wGrze = false
        const tu = player.position()
        const nowa = !obok(tu)
        if (nowa) srodek = tu
        muzyka(false)
        gameplay.setGameMode(CREATIVE, mobs.target(LOCAL_PLAYER))
        player.execute("title @s times 5 60 10")
        duzyNapis(nowa ? "Buduję arenę..." : "Odnawiam arenę...", "Poczekaj chwilkę")
        player.execute("tp @s " + xyz(0.5, 0, 0.5))
        budujMape()
        buduje = false
        duzyNapis("Arena gotowa!", potem)
        dzwiek("random.levelup")
    }

    // ===== runda =====
    function kapsulaStart(bezAreny: string, jak: string): boolean {
        przerwij = false
        brak = !srodek
        if (brak) {
            player.execute("title @s times 5 60 10")
            duzyNapis(bezAreny, jak)
            dzwiek("note.bass")
            return false
        }
        while (buduje) loops.pause(100)
        wGrze = true
        zywy = false
        startRundy = zegar()
        bryla(-15, 0, -15, 15, 16, 15, "air")
        bryla(-2, 17, -2, 2, 21, 2, "glass")
        bryla(-1, 18, -1, 1, 20, 1, "air")
        player.execute("tp @s " + xyz(0.5, 18, 0.5) + " facing " + xyz(0.5, 0, -12))
        player.execute("spawnpoint @s " + xyz(0.5, 5, -19.5))
        gameplay.setGameMode(SURVIVAL, mobs.target(LOCAL_PLAYER))
        player.execute("effect @s instant_health 1 10 true")
        player.execute("weather thunder")
        muzyka(true)
        return true
    }

    function piorun(x: number, z: number) {
        player.execute("summon lightning_bolt " + xyz(x + 0.5, 10, z + 0.5))
    }

    function burza(od: number) {
        if (nieGraj()) return
        player.execute("title @s times 0 22 4")
        for (let i = granice(od, 1, 60); i > 0 && !przerwij; i--) {
            const t = zegar()
            duzyNapis("" + i, "Przygotuj się!")
            // co sekundę walą dwie wieże, raz jedna para, raz druga
            if (i % 2 == 0) {
                piorun(-17, -17)
                piorun(17, 17)
            } else {
                piorun(17, -17)
                piorun(-17, 17)
            }
            doChwili(t + 20)
        }
        if (przerwij) return
        player.execute("title @s times 0 30 10")
        duzyNapis("START!", "Uciekaj przed kowadłami!")
    }

    function losuj(ile: number): number[][] {
        const w: number[][] = []
        for (let i = 0; i < ile; i++) w.push([randint(-15, 15), randint(-15, 15)])
        return w
    }
    // Iskry na podłodze pokazują, gdzie zaraz spadnie kowadło.
    function ostrzez(cel: number[][]) {
        for (const q of cel) player.execute("particle minecraft:critical_hit_emitter " + xyz(q[0] + 0.5, 0.9, q[1] + 0.5))
    }

    function deszczKowadel(sekundy: number, ile: number, fale: number) {
        if (nieGraj()) return
        sekundy = granice(sekundy, 5, 300)
        ile = granice(ile, 1, 30)
        fale = granice(fale, 1, 4)
        bryla(-2, 17, -2, 2, 21, 2, "air")
        player.execute("tp @s " + xyz(0.5, 0, 0.5))
        zywy = true
        const krok = Math.round(20 / fale)
        const koniecT = zegar() + sekundy * 20
        let cel = losuj(ile)
        ostrzez(cel)
        let nast = zegar() + krok
        let sek = -1
        while (zywy && !przerwij && zegar() < koniecT) {
            doChwili(Math.min(nast, koniecT))
            if (!zywy || przerwij || zegar() >= koniecT) break
            nast += krok
            // Ostatnia sekunda bez nowych kowadeł, żeby po czasie nic już nie spadło na głowę.
            if (zegar() + 20 < koniecT) {
                for (const q of cel) klocek(q[0], 11, q[1], "anvil")
                cel = losuj(ile)
                ostrzez(cel)
            }
            const zostalo = Math.max(0, Math.ceil((koniecT - zegar()) / 20))
            if (zostalo != sek) {
                sek = zostalo
                // Kowadła, które już spadły, znikają.
                bryla(-15, 0, -15, 15, 1, 15, "air")
                player.execute("title @s actionbar Przetrwaj jeszcze: " + zostalo + " s")
            }
        }
        bryla(-15, 0, -15, 15, 1, 15, "air")
        if (zywy && !przerwij) player.execute("title @s actionbar Przetrwaj jeszcze: 0 s")
        if (!zywy && !przerwij) muzyka(false)
    }

    function czyPrzetrwal(): boolean {
        return zywy && !przerwij && !brak && wGrze
    }

    function napisz(tytul: string, podpis: string) {
        if (przerwij || brak) return
        player.execute("title @s times 5 60 10")
        duzyNapis(tytul, podpis)
    }

    function koniecGry() {
        wGrze = false
        if (!srodek) return
        muzyka(false)
        player.execute("weather clear")
        player.execute("time set day")
        gameplay.setGameMode(CREATIVE, mobs.target(LOCAL_PLAYER))
    }

    // ===== finał: prawdziwe fajerwerki z pakietu i deszcz diamentów =====
    // Pakiet Kuznia-Fajerwerki ma gotowe wyrzutnie pełne kolorowych rakiet. Bez pakietu lecą białe rakiety.
    function linie(para: number, co: string) {
        if (para == 0) {
            bryla(-21, 0, -22, 21, 0, -22, co)
            bryla(-21, 0, 22, 21, 0, 22, co)
        } else {
            bryla(-22, 0, -21, -22, 0, 21, co)
            bryla(22, 0, -21, 22, 0, 21, co)
        }
    }
    function uwagaPakiet() {
        if (bezPakietu) return
        bezPakietu = true
        player.say("Brak pakietu Kuznia-Fajerwerki: rakiety są białe. Wgraj pakiet do świata, a będą kolorowe.")
    }

    function final(ognie: boolean, diamenty: boolean) {
        if (przerwij || brak || !srodek) return
        player.execute("weather clear")
        player.execute("time set midnight")
        if (ognie) player.execute("structure load kuznia:pokaz " + xyz(-22, 0, -22))
        if (diamenty) player.execute("structure load kuznia:diamenty " + xyz(-12, 16, -12))
        loops.pause(150)
        const jest = !blocks.testForBlock(AIR, ognie ? p(-22, 0, -20) : p(-12, 16, -12))
        if (!jest) {
            uwagaPakiet()
            if (diamenty) {
                for (let a = -12; a <= 12; a += 6) {
                    for (let b = -12; b <= 12; b += 6) {
                        klocek(a, 16, b, "dropper")
                        player.execute("replaceitem block " + xyz(a, 16, b) + " slot.container 0 diamond 4")
                    }
                }
            }
        }
        for (let i = 0; i < 10 && !przerwij; i++) {
            const t = zegar()
            if (ognie) {
                if (jest) linie(i % 2, "redstone_block 0 replace air -1")
                else for (let k = 0; k < 4; k++) player.execute("summon fireworks_rocket " + xyz(randint(-21, 21), 1, k < 2 ? -22 : 22))
            }
            const sypie = diamenty && i % 2 == 0
            if (sypie) bryla(-12, 17, -12, 12, 17, 12, "redstone_block")
            doChwili(t + 3)
            if (ognie && jest) linie(i % 2, "air 0 replace redstone_block -1")
            if (sypie) bryla(-12, 17, -12, 12, 17, 12, "air")
            doChwili(t + 16)
        }
        doChwili(zegar() + 60)
        if (ognie) {
            linie(0, "air")
            linie(1, "air")
        }
        if (diamenty) bryla(-12, 16, -12, 12, 17, 12, "air")
        player.execute("time set day")
    }

    // Jedna rakieta w wybranym kształcie i kolorze, z wyrzutni na placu przed fosą.
    function jednaRakieta(ksztalt: number, kolor: number) {
        if (!srodek) return
        const x = randint(-20, 20)
        const z = randint(0, 1) == 0 ? -22 : 22
        player.execute("structure load kuznia:r_" + ksztalt + "_" + kolor + " " + xyz(x, 0, z))
        loops.pause(150)
        if (blocks.testForBlock(AIR, p(x, 0, z))) {
            uwagaPakiet()
            player.execute("summon fireworks_rocket " + xyz(x, 1, z))
            return
        }
        klocek(x + 1, 0, z, "redstone_block")
        loops.pause(200)
        klocek(x + 1, 0, z, "air")
        klocek(x, 0, z, "air")
    }

    // Słowo graj w trakcie rundy zaczyna od nowa. MakeCode trzyma je w kolejce do końca
    // poprzedniej rundy, więc tę rundę szybko kończymy. To samo słowo mogło przed chwilą
    // uruchomić nową rundę, dlatego kończymy tylko rundę, która trwa już ponad sekundę.
    player.onChat("*", function () {
        const slowo = player.message().toLowerCase()
        if (slowo.indexOf("graj") < 0 || !wGrze) return
        if (zegar() - startRundy > 20) {
            przerwij = true
            duzyNapis("Od nowa!", "Poczekaj chwilkę")
        }
    })

    /**
     * Buduje Kuźnię Burzy wokół gracza. Stojąc na starej arenie, odnawiasz ją w tym samym miejscu.
     */
    //% block="zbuduj arenę wokół mnie"
    export function zbudujArene() {
        arenaWokol("Wpisz: graj")
    }

    /**
     * Sprząta arenę, stawia szklaną kapsułę i zamyka w niej gracza. Włącza muzykę.
     */
    //% block="szklana kapsuła startowa"
    export function kapsula() {
        kapsulaStart("Najpierw arena!", "Wpisz: arena")
    }

    /**
     * Odlicza sekundy, a pioruny biją w wieże
     */
    //% block="odliczanie od $od z piorunami"
    //% od.defl=10
    export function odliczanie(od: number) {
        burza(od)
    }

    /**
     * Kapsuła znika, z nieba lecą kowadła. Iskry pokazują, gdzie spadną. Spadnięte kowadła znikają.
     */
    //% block="deszcz kowadeł|czas (sekundy) $sekundy|kowadeł w fali $ile|fal na sekundę $fale"
    //% sekundy.defl=30 ile.defl=8 fale.defl=2
    export function deszcz(sekundy: number, ile: number, fale: number) {
        deszczKowadel(sekundy, ile, fale)
    }

    /**
     * Prawda, jeśli gracz przeżył deszcz kowadeł
     */
    //% block="gracz przetrwał"
    export function przetrwal(): boolean {
        return czyPrzetrwal()
    }

    /**
     * Duży napis na środku ekranu
     */
    //% block="pokaż napis $tytul|mały napis $podpis"
    //% tytul.defl="PRZETRWAŁEŚ!" podpis.defl="Mistrz Kuźni"
    export function napis(tytul: string, podpis: string) {
        napisz(tytul, podpis)
    }

    /**
     * Wielkie kolorowe fajerwerki dookoła areny i deszcz diamentów
     */
    //% block="fajerwerki"
    export function fajerwerki() {
        final(true, true)
    }

    /**
     * Cisza, czyste niebo i tryb kreatywny
     */
    //% block="koniec gry"
    export function koniec() {
        koniecGry()
    }
}
