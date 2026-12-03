// Demonstration fixtures. Sector deltas are in seconds against lap 8.
function withLaps(profile, sixth, seventh) {
  const splits = {6: sixth, 7: seventh, 8: [0, 0, 0]};
  return {
    ...profile,
    laps: Object.fromEntries(Object.entries(splits).map(([number, sectors]) => {
      const total = profile.reference.reduce((sum, split, i) => sum + split + sectors[i], 0);
      return [number, {time: Math.round(total * 100) / 100, sectors}];
    }))
  };
}

export const profiles = {
  kart: withLaps({
    label: 'Karting', venue: 'Tor Północny', focus: 'Zakręt 4', reference: [15.32, 16.14, 15.90],
    timing: 'Źródło w scenariuszu: pomiar toru partnerskiego',
    sensor: 'Na torze halowym oficjalny pomiar dostarcza czasy okrążeń przy słabym GPS. Nadajnik Bluetooth na mecie może wskazać moment jej przekroczenia.',
    evidence: 'Największa różnica linii na przykładowej mapie wypada przy zakręcie 4.',
    coach: 'Po sesji porównaj linię w zakręcie 4 z własnym rekordem. Na następnym treningu skup się na powtarzalności i porównaj czas sektora 2.'
  }, [.18, .39, .19], [.05, .34, .07]),
  auto: withLaps({
    label: 'Samochód', venue: 'Autodrom Wschód', focus: 'Szykana', reference: [30.44, 32.10, 29.88],
    timing: 'Źródło w scenariuszu: telefon i zewnętrzny GNSS',
    sensor: 'Odbiornik GNSS może dostarczać pozycję i prędkość z częstotliwością 10–25 Hz. OBD-II może uzupełnić zapis o położenie pedału gazu i obroty silnika.',
    evidence: 'Przykładowy ślad OBD-II pokazuje różnicę momentu otwarcia gazu na wyjściu z szykany.',
    coach: 'Zestaw prędkość i moment otwarcia gazu na wyjściu z szykany z własnym najlepszym okrążeniem. Sprawdź, czy w kolejnej sesji tempo w sektorze 2 jest bardziej powtarzalne.'
  }, [.30, .71, .22], [.16, .43, .14]),
  moto: withLaps({
    label: 'Motocykl', venue: 'Tor Południowy', focus: 'Zakręt 3', reference: [24.86, 28.45, 28.39],
    timing: 'Źródło w scenariuszu: telefon i odbiornik GNSS',
    sensor: 'Żyroskop telefonu może wspierać szacowanie kąta złożenia. Opcjonalny GNSS uzupełnia pozycję i prędkość.',
    evidence: 'Zapis demonstracyjny wskazuje większe złożenie przy niższej prędkości niż na najlepszym okrążeniu.',
    coach: 'Po sesji porównaj kąt złożenia i prędkość w zakręcie 3 z własnym najlepszym okrążeniem. Omów różnicę z instruktorem i obserwuj powtarzalność przejazdów.'
  }, [.20, .66, .18], [.18, .45, .16]),
  cross: withLaps({
    label: 'Motocross', venue: 'Tor Piaskowy', focus: 'Sekcja fal', reference: [37.30, 42.40, 35.20],
    timing: 'Źródło w scenariuszu: transponder toru',
    sensor: 'Transponder dostarcza czasy okrążeń, a czujniki ruchu pozwalają analizować powtarzalność tempa i sygnały lądowań. Zmiany nawierzchni ograniczają porównywalność linii.',
    evidence: 'W demonstracji największa różnica czasu przypada na sektor z sekcją fal.',
    coach: 'Porównaj tempo w sekcji fal w okrążeniach o podobnych warunkach nawierzchni. W kolejnej sesji sprawdź, czy czasy sektora są bardziej powtarzalne.'
  }, [.35, 1.02, .38], [.22, .80, .30])
};

export const scenarios = {
  start: {users: 1000, tracks: 5, unitCost: 67.58},
  kart: {users: 10000, tracks: 30, unitCost: 15.39},
  multi: {users: 50000, tracks: 80, unitCost: 6.71}
};
