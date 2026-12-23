# Kowadłowa Burza | 8–10 lat

Minecraft Education • MakeCode • wersja 2.0.0

Rozszerzenie dodaje zakładkę **KUŹNIA**. Dziecko buduje arenę, chowa się w szklanej kapsule, przeżywa burzę z piorunami i 30 sekund deszczu kowadeł. Za wygraną są wielkie fajerwerki i deszcz diamentów.

## Jak dodać

W MakeCode: **Nowy projekt → Rozszerzenia** i wklej `https://github.com/michalprzytula17022003-jpg/kuznia-8-10`. Stary projekt trzyma starą wersję, więc zawsze zakładaj nowy.

## Sterowanie

| Wpisz na czacie (T) | Co się dzieje |
| --- | --- |
| `arena` | Buduje arenę wokół Ciebie. Na starej arenie lub obok niej odnawia ją w tym samym miejscu. W trakcie rundy najpierw ją kończy. |
| `graj` | Kapsuła, odliczanie z piorunami, deszcz kowadeł, wynik. Wpisane w trakcie rundy zaczyna od nowa. |

## Pełny kod

```typescript
player.onChat("arena", function () {
    kuznia.zbudujArene()
    player.say("Arena gotowa! Wpisz: graj")
})
player.onChat("graj", function () {
    kuznia.kapsula()
    kuznia.odliczanie(10)
    kuznia.deszcz(30, 8, 2)
    if (kuznia.przetrwal()) {
        kuznia.napis("PRZETRWAŁEŚ!", "Mistrz Kuźni")
        kuznia.fajerwerki()
    } else {
        kuznia.napis("Koniec gry", "Spróbuj jeszcze raz")
    }
    kuznia.koniec()
})
```

## Pakiet z fajerwerkami (raz na komputer)

`Kuznia-Fajerwerki.mcpack` ma gotowe wyrzutnie pełne kolorowych rakiet z Minecrafta (duże kule, gwiazdy, wybuchy, creeper) i podajniki z diamentami. Komendą nie da się zrobić kolorowej rakiety, dlatego są w pakiecie.

1. Pobierz `Kuznia-Fajerwerki.mcpack` z tego repozytorium i kliknij go dwa razy. Minecraft Education sam go zaimportuje.
2. W ustawieniach świata wejdź w **Pakiety zachowań** i włącz **Kowadłowa Burza: fajerwerki**.
3. Wyeksportowany potem świat ma pakiet w środku, więc na innych komputerach wystarczy sam świat.

Bez pakietu gra też działa: diamenty sypią się normalnie, a rakiety są białe. Na czacie pojawi się wtedy jedna podpowiedź.

## Co nowego w wersji 2.0

- Ładniejsza arena: mury z polerowanego czarnego kamienia z filarami i lampami, wieże z piorunochronami, fosa z lawą, posadzka w kratę i złoty środek, ogniska na placu, balkon z balustradą.
- Iskry na podłodze pokazują, gdzie za chwilę spadnie kowadło. Spadnięte kowadła znikają co sekundę.
- Muzyka w tle od kapsuły do końca gry.
- Finał: 43 wyrzutnie dookoła areny strzelają naraz, a z nieba sypie się 100 diamentów.
- Arena nie blokuje się: drugi raz w tym samym miejscu jest odnawiana, a w trakcie rundy najpierw kończy rundę.

#### Metadane (używane do wyszukiwania, renderowania)

* for PXT/minecraft
