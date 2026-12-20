-- CragBeta Seed Data
-- Realistic Polish climbing crags, routes, boulders, demo climbers, ascents, beta guides, votes, and comments.
-- Demo climber password for local PostgreSQL testing: "cragbeta123" (bcrypt hash below).

INSERT INTO users (id, username, password_hash, display_name, home_crag, height_cm, ape_index_cm, avatar_color, bio, created_at)
VALUES
  (
    'user-kasia',
    'kasia_wspina',
    '$2a$10$qFgsB/NNUfe3PnJtti1Zbe2.lDxESm6KwZcFzy.pAaBDpxHa.BlDC',
    'Kasia Nowak',
    'Dolina Kobylańska',
    166,
    2,
    '#C85A32',
    'Jurajskie płyty i techniczne krawądki. Zawsze z dokładną betą dla niższego zasięgu.',
    '2025-03-10T09:00:00Z'
  ),
  (
    'user-tomek',
    'tomek_jura',
    '$2a$10$qFgsB/NNUfe3PnJtti1Zbe2.lDxESm6KwZcFzy.pAaBDpxHa.BlDC',
    'Tomek Kowalski',
    'Podlesice',
    181,
    5,
    '#2F5D50',
    'Weekendowy łowca klasyków na Jurze Północnej. Lubię długie, wytrzymałościowe sportówki.',
    '2025-03-12T11:30:00Z'
  ),
  (
    'user-marta',
    'marta_boulder',
    '$2a$10$qFgsB/NNUfe3PnJtti1Zbe2.lDxESm6KwZcFzy.pAaBDpxHa.BlDC',
    'Marta Zielińska',
    'Zimny Dół',
    171,
    1,
    '#8B4513',
    'Bouldering w piaskowcu i wapieniu. Podhaczenia pięty i kompresje to mój żywioł.',
    '2025-03-15T14:20:00Z'
  ),
  (
    'user-piotr',
    'piotr_trad',
    '$2a$10$qFgsB/NNUfe3PnJtti1Zbe2.lDxESm6KwZcFzy.pAaBDpxHa.BlDC',
    'Piotr Wiśniewski',
    'Sokoliki',
    178,
    3,
    '#3B5B78',
    'Granitowe rysy, własna asekuracja i stare klasyki. Kości i friendy zawsze przy uprzęży.',
    '2025-03-18T16:45:00Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO crags (id, name, region, rock_type, approach_minutes, description)
VALUES
  (
    'crag-kobylanska',
    'Dolina Kobylańska',
    'Jura Krakowsko-Częstochowska',
    'Wapień',
    10,
    'Jedna z najpopularniejszych dolinek podkrakowskich z bogatym wyborem dróg sportowych na jasnym, miejscami wyślizganym wapieniu.'
  ),
  (
    'crag-podlesice',
    'Podlesice',
    'Jura Północna',
    'Wapień',
    15,
    'Klasyczny rejon z Górą Zborów i Kołoczkiem. Długie linie w pionie, techniczne płyty oraz wymagające rysy na własnej asekuracji.'
  ),
  (
    'crag-rzedkowice',
    'Rzędkowice',
    'Jura Północna',
    'Wapień',
    12,
    'Ponad kilometrowy pas skał z kultowymi turniami (Okiennik, Turnia Lechfora, Wysoka). Różnorodne formacje od kominów po mocne przewieszenia.'
  ),
  (
    'crag-sokoliki',
    'Sokoliki',
    'Rudawy Janowickie',
    'Granit',
    20,
    'Kultowy granitowy rejon Polski: Krzywa Turnia, Sukiennice i Husyckie Skały. Idealne tarcie, ostre kanty i wymagające rysy tradowe.'
  ),
  (
    'crag-zimny-dol',
    'Zimny Dół',
    'Wyżyna Krakowsko-Częstochowska',
    'Wapień',
    8,
    'Główny podkrakowski ogródek boulderowy w leśnym rezerwacie. Przewieszone okapy, techniczne połogi i wymagające ściski.'
  ),
  (
    'crag-ciezkowice',
    'Ciężkowice',
    'Pogórze Ciężkowickie',
    'Piaskowiec',
    10,
    'Malownicze piaskowcowe głazy i bloki w rezerwacie Skamieniałe Miasto oraz okolicznych sektorach. Oblaki, klamy i wymagające wyjścia na top.'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO routes (
  id, crag_id, name, grade_pl, grade_fr, style,
  length_meters, bolts_count, rock_type, description, wall_preset, created_by, created_at
)
VALUES
  (
    'route-filar-pokutnikow',
    'crag-kobylanska',
    'Filar Pokutników',
    'VI.1',
    '6a+',
    'sport',
    22,
    8,
    'Wapień',
    'Klasyczna linia biegnąca eksponowanym filarem z technicznym przejściem przez mały okapik w połowie wysokości.',
    'limestone_slab',
    'user-kasia',
    '2025-04-01T08:00:00Z'
  ),
  (
    'route-droga-przez-plyte',
    'crag-kobylanska',
    'Droga przez Płytę',
    'VI.2',
    '6b+',
    'sport',
    18,
    7,
    'Wapień',
    'Równa, techniczna płyta wymagająca dokładnej pracy nóg na drobnych wapiennych stopniach i otwartych krawądkach.',
    'limestone_slab',
    'user-kasia',
    '2025-04-02T09:15:00Z'
  ),
  (
    'route-krakowski-desant',
    'crag-kobylanska',
    'Krakowski Desant',
    'VI.4',
    '7b+',
    'sport',
    20,
    8,
    'Wapień',
    'Atletyczny pasaż po dwójkach i ostrych krawądkach w lekkim przewieszeniu z dynamicznym strzałem do klamy pod łańcuchem.',
    'limestone_overhang',
    'user-tomek',
    '2025-04-03T10:30:00Z'
  ),
  (
    'route-rysa-babinskiego',
    'crag-podlesice',
    'Rysa Babińskiego',
    'VI.1+',
    '6b',
    'trad',
    25,
    0,
    'Wapień',
    'Piękna, ciągowa rysa o zmiennej szerokości na własnej asekuracji. Doskonałe miejsca na kości i średnie friendy.',
    'granite_crack',
    'user-piotr',
    '2025-04-04T11:00:00Z'
  ),
  (
    'route-plyta-slonca',
    'crag-podlesice',
    'Płyta Słońca',
    'VI.2+',
    '6c',
    'sport',
    24,
    9,
    'Wapień',
    'Długa wytrzymałościowa wspinaczka w słonecznym pionie z kruksowym sięgnięciem do płytkiej dziurki przy szóstej wpince.',
    'limestone_slab',
    'user-tomek',
    '2025-04-05T12:00:00Z'
  ),
  (
    'route-biala-dama',
    'crag-podlesice',
    'Biała Dama',
    'VI.4+',
    '7c',
    'sport',
    22,
    9,
    'Wapień',
    'Wymagająca, techniczno-siłowa linia w białym wapieniu z serią dalekich ruchów po małych krawądkach i wysokim podhaczeniem pięty.',
    'limestone_overhang',
    'user-tomek',
    '2025-04-06T13:15:00Z'
  ),
  (
    'route-komin-pokutnikow',
    'crag-rzedkowice',
    'Komin Pokutników',
    'VI.1',
    '6a+',
    'trad',
    26,
    2,
    'Wapień',
    'Klasyczny komin z zacięciem i zapieraczką. Wymaga dobrego ustawienia ciała i osadzania własnych przelotów w głębi formacji.',
    'granite_crack',
    'user-piotr',
    '2025-04-07T08:45:00Z'
  ),
  (
    'route-lewy-okap',
    'crag-rzedkowice',
    'Lewy Okap',
    'VI.3',
    '7a',
    'sport',
    19,
    7,
    'Wapień',
    'Mocne przewieszenie przez wyraźny dach z dobrymi klamami na wyjściu i kluczowym podhaczeniem palców przy przełamaniu.',
    'limestone_overhang',
    'user-kasia',
    '2025-04-08T10:00:00Z'
  ),
  (
    'route-krolowa-rzedkowic',
    'crag-rzedkowice',
    'Królowa Rzędkowic',
    'VI.5',
    '8a',
    'sport',
    21,
    8,
    'Wapień',
    'Kultowy ekstrem wytrzymałościowo-siłowy. Ciąg trudnych ruchów po małych dziurkach i odciągach bez wyraźnego miejsca na rest.',
    'limestone_overhang',
    'user-tomek',
    '2025-04-09T14:00:00Z'
  ),
  (
    'route-rysa-gorczyca',
    'crag-sokoliki',
    'Rysa Gorczyca',
    'VI.2',
    '6b+',
    'trad',
    28,
    1,
    'Granit',
    'Granitowa rysa na dłonie i palce w szorstkiej skale. Klasyk Sokolików nagradzający pewne klinowanie i dobrą psychę.',
    'granite_crack',
    'user-piotr',
    '2025-04-10T09:30:00Z'
  ),
  (
    'route-sokolikowy-kant',
    'crag-sokoliki',
    'Sokolikowy Kant',
    'VI.3+',
    '7a+',
    'sport',
    24,
    9,
    'Granit',
    'Eksponowany granitowy kant ze świetnym tarciem, technicznym przełożeniem nóg na wysokie stopnie i boulderową końcówką.',
    'granite_crack',
    'user-piotr',
    '2025-04-11T11:20:00Z'
  ),
  (
    'route-zimny-okap',
    'crag-zimny-dol',
    'Zimny Okap',
    'VI.3',
    '7A',
    'boulder',
    4,
    0,
    'Wapień',
    'Start z siedzenia w głębokim wapiennym okapie. Kompresja po oblakach, podhaczenie pięty na krawędzi dachu i dynamiczne wyjście.',
    'limestone_overhang',
    'user-marta',
    '2025-04-12T15:00:00Z'
  ),
  (
    'route-szczelina-wschodu',
    'crag-zimny-dol',
    'Szczelina Wschodu',
    'VI.4',
    '7B',
    'boulder',
    5,
    0,
    'Wapień',
    'Siłowy problem w przewieszonej ściance z ostrym ściskiem w połowie i precyzyjnym wyrzutem lewej ręki do dalekiej klamki.',
    'limestone_overhang',
    'user-marta',
    '2025-04-13T16:10:00Z'
  ),
  (
    'route-piaskowcowy-trawers',
    'crag-ciezkowice',
    'Piaskowcowy Trawers',
    'VI.2+',
    '6C+',
    'boulder',
    4,
    0,
    'Piaskowiec',
    'Długi, techniczny trawers po piaskowcowych oblakach z wymagającym utrzymaniem balansu ciała i delikatnym wyjściem na płytę.',
    'sandstone_boulder',
    'user-marta',
    '2025-04-14T12:40:00Z'
  ),
  (
    'route-czarownica-direct',
    'crag-ciezkowice',
    'Czarownica Direct',
    'VI.4+',
    '7C',
    'boulder',
    5,
    0,
    'Piaskowiec',
    'Kultowy, siłowy problem w piaskowcu na wysokim bloku. Seria dalekich ruchów z oblaków i wymagający mantlowy top-out.',
    'sandstone_boulder',
    'user-marta',
    '2025-04-15T13:50:00Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO ascents (
  id, route_id, user_id, style, attempts, climbed_at, perceived_grade, rating, notes, created_at
)
VALUES
  ('ascent-1', 'route-filar-pokutnikow', 'user-kasia', 'OS', 1, '2025-05-02', 'VI.1', 5, 'Świetna rozgrzewka, czyste prowadzenie od pierwszej próby.', '2025-05-02T17:00:00Z'),
  ('ascent-2', 'route-droga-przez-plyte', 'user-kasia', 'Flash', 1, '2025-05-04', 'VI.2', 5, 'Beta z wysokim lewym stopniem w kruksie zadziałała idealnie.', '2025-05-04T18:10:00Z'),
  ('ascent-3', 'route-lewy-okap', 'user-kasia', 'RP', 4, '2025-05-11', 'VI.3', 5, 'Po rozpracowaniu podhaczenia palców na krawędzi okapu poszło płynnie.', '2025-05-11T19:00:00Z'),
  ('ascent-4', 'route-plyta-slonca', 'user-kasia', 'RP', 2, '2025-05-18', 'VI.2+', 4, 'Kluczowy sięg wymagał maksymalnego dociągnięcia ze stopnia pośredniego.', '2025-05-18T17:30:00Z'),
  ('ascent-5', 'route-zimny-okap', 'user-kasia', 'RP', 5, '2025-05-25', 'VI.3', 4, 'Mocna sesja boulderowa, świetne tarcie po chłodnym poranku.', '2025-05-25T16:40:00Z'),
  ('ascent-6', 'route-krakowski-desant', 'user-tomek', 'RP', 3, '2025-05-03', 'VI.4', 5, 'Strzał do klamy siadł za trzecią wstawką, super linia!', '2025-05-03T18:00:00Z'),
  ('ascent-7', 'route-biala-dama', 'user-tomek', 'RP', 6, '2025-05-14', 'VI.4+', 5, 'Życiówka sezonu na Podlesicach. Klucz to spokojny oddech przed kruksem.', '2025-05-14T19:20:00Z'),
  ('ascent-8', 'route-krolowa-rzedkowic', 'user-tomek', 'RP', 9, '2025-06-01', 'VI.5', 5, 'Projekt dopięty! Wytrzymałość siłowa w górnej części dała w kość.', '2025-06-01T19:45:00Z'),
  ('ascent-9', 'route-plyta-slonca', 'user-tomek', 'OS', 1, '2025-05-09', 'VI.2+', 4, 'Bardzo przyjemne, długie wspinanie w dobrym rytmie.', '2025-05-09T16:30:00Z'),
  ('ascent-10', 'route-filar-pokutnikow', 'user-tomek', 'OS', 1, '2025-05-01', 'VI.1', 4, 'Klasyk na rozgrzewkę, trochę wyślizgane stopnie na dole.', '2025-05-01T15:00:00Z'),
  ('ascent-11', 'route-zimny-okap', 'user-marta', 'Flash', 1, '2025-05-05', 'VI.3', 5, 'Kompresja siedzi jak przyklejona, świetna linia w Zimnym Dole.', '2025-05-05T17:15:00Z'),
  ('ascent-12', 'route-szczelina-wschodu', 'user-marta', 'RP', 4, '2025-05-16', 'VI.4', 5, 'Ostry ścisk w połowie wymaga mocnego kciuka i napięcia brzucha.', '2025-05-16T18:30:00Z'),
  ('ascent-13', 'route-piaskowcowy-trawers', 'user-marta', 'OS', 1, '2025-05-20', 'VI.2+', 5, 'Piaskowiec w Ciężkowicach był idealnie suchy, czysta przyjemność.', '2025-05-20T16:50:00Z'),
  ('ascent-14', 'route-czarownica-direct', 'user-marta', 'RP', 7, '2025-06-04', 'VI.4+', 5, 'Mantel na wyjściu podnosi ciśnienie, ale ruchy w przewieszeniu rewelacyjne.', '2025-06-04T19:10:00Z'),
  ('ascent-15', 'route-rysa-babinskiego', 'user-piotr', 'OS', 1, '2025-05-08', 'VI.1+', 5, 'Świetna asekuracja z zielonego i czerwonego frienda, klasyk!', '2025-05-08T17:40:00Z'),
  ('ascent-16', 'route-komin-pokutnikow', 'user-piotr', 'OS', 1, '2025-05-12', 'VI.1', 4, 'Klasyczny komin z klimatem lat 80., warto wziąć większego cama.', '2025-05-12T18:05:00Z'),
  ('ascent-17', 'route-rysa-gorczyca', 'user-piotr', 'RP', 2, '2025-05-22', 'VI.2', 5, 'Granit trzyma niesamowicie, czysta praca w klinach na dłonie.', '2025-05-22T18:25:00Z'),
  ('ascent-18', 'route-sokolikowy-kant', 'user-piotr', 'PP', 3, '2025-05-29', 'VI.3+', 5, 'Ekspozycja na kancie robi wrażenie, klucz to zaufanie tarciowym stopniom.', '2025-05-29T19:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO beta_guides (id, route_id, user_id, title, summary, key_tags, created_at)
VALUES
  (
    'beta-lewy-okap-kasia',
    'route-lewy-okap',
    'user-kasia',
    'Techniczne przełamanie okapu bez dalekiego strzału',
    'Sekwencja sprawdzona przy wzroście 166 cm: kluczowe podhaczenie palców prawej stopy pozwala statycznie sięgnąć krawądki nad dachem.',
    ARRAY['niższy zasięg', 'podhaczenie palców', 'statycznie'],
    '2025-05-12T10:00:00Z'
  ),
  (
    'beta-lewy-okap-tomek',
    'route-lewy-okap',
    'user-tomek',
    'Szybkie wyjście dynamiczne przez krawędź dachu',
    'Wariant dla wyższego zasięgu: omija pośrednią krawądkę i idzie dynamicznie z oblaka prosto do klamy na wyjściu.',
    ARRAY['wysoki zasięg', 'dynamicznie', 'siłowo'],
    '2025-05-13T12:30:00Z'
  ),
  (
    'beta-krakowski-desant-tomek',
    'route-krakowski-desant',
    'user-tomek',
    'Sekwencja na dwójki i strzał pod łańcuchem',
    'Zaczynamy od dobrej dwójki prawą ręką, przekładamy lewą na odciąg i po wysokim lewym stopniu robimy kontrolowany ruch do klamy.',
    ARRAY['dziurki', 'dynamicznie', 'mocny korpus'],
    '2025-05-04T09:15:00Z'
  ),
  (
    'beta-zimny-okap-marta',
    'route-zimny-okap',
    'user-marta',
    'Kompresja po oblakach z wysoką piętą na krawędzi',
    'Zamiast zrywać nogi w dachu, zahacz prawą piętę wysoko na kancie — wyjście na top robi się całkowicie kontrolowane.',
    ARRAY['podhaczenie pięty', 'kompresja', 'oblaki'],
    '2025-05-06T11:00:00Z'
  ),
  (
    'beta-sokolikowy-kant-piotr',
    'route-sokolikowy-kant',
    'user-piotr',
    'Granitowy kant — praca stóp na tarciu',
    'Utrzymaj biodra blisko kantu i nie ciągnij rękami na siłę. Wysoki prawy stopień na tarciu odciąża palce w kluczowym momencie.',
    ARRAY['tarcie', 'balans', 'wysoki stopień'],
    '2025-05-30T14:20:00Z'
  ),
  (
    'beta-droga-przez-plyte-kasia',
    'route-droga-przez-plyte',
    'user-kasia',
    'Płynny patent na płytę bez zrywania pozycji',
    'Kluczowe jest zejście ciężarem nisko na lewą nogę przed sięgnięciem małej krawądki po prawej stronie ryski.',
    ARRAY['płyta', 'praca nóg', 'statycznie'],
    '2025-05-05T10:30:00Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO beta_steps (id, beta_id, step_number, hold_x, hold_y, limb, hold_type, description)
VALUES
  -- Beta 1: Lewy Okap (Kasia)
  ('step-1-1', 'beta-lewy-okap-kasia', 1, 34.00, 82.00, 'LH', 'klamka', 'Ustaw lewą rękę głęboko w klamie pod okapem i wciągnij biodra pod dach.'),
  ('step-1-2', 'beta-lewy-okap-kasia', 2, 62.00, 74.00, 'RF', 'stopień', 'Podhacz palce prawej stopy na wyraźnym progu pod okapem, aby ustabilizować wahadło.'),
  ('step-1-3', 'beta-lewy-okap-kasia', 3, 56.00, 56.00, 'RH', 'krawądka', 'Sięgnij prawą ręką do ostrej krawądki na samym przełamaniu okapu.'),
  ('step-1-4', 'beta-lewy-okap-kasia', 4, 30.00, 44.00, 'LF', 'stopień', 'Przełóż lewą stopę wysoko na krawędź po lewej stronie, dociągając biodro do ściany.'),
  ('step-1-5', 'beta-lewy-okap-kasia', 5, 48.00, 26.00, 'LH', 'klamka', 'Statycznie wyjdź lewą ręką do dużej klamy nad okapem i wciągnij się na rest.'),

  -- Beta 2: Lewy Okap (Tomek)
  ('step-2-1', 'beta-lewy-okap-tomek', 1, 36.00, 80.00, 'LH', 'klamka', 'Chwyć pewnie klamę wyjściową pod okapem z lekko zgiętym łokciem.'),
  ('step-2-2', 'beta-lewy-okap-tomek', 2, 60.00, 62.00, 'RH', 'oblak', 'Złap oblak na krawędzi dachu w otwartym chwycie i napnij korpus.'),
  ('step-2-3', 'beta-lewy-okap-tomek', 3, 45.00, 52.00, 'BODY', 'ścisk', 'Skręć lewe biodro do ściany, przygotowując dynamiczne wybicie z obu nóg.'),
  ('step-2-4', 'beta-lewy-okap-tomek', 4, 48.00, 25.00, 'LH', 'klamka', 'Dynamicznie strzel lewą ręką prosto do klamy wyjściowej nad dachem.'),

  -- Beta 3: Krakowski Desant (Tomek)
  ('step-3-1', 'beta-krakowski-desant-tomek', 1, 58.00, 76.00, 'RH', 'dziurka', 'Wejdź pewnie palcem wskazującym i środkowym w głęboką dwójkę po prawej.'),
  ('step-3-2', 'beta-krakowski-desant-tomek', 2, 32.00, 62.00, 'LH', 'krawądka', 'Złap pionowy odciąg lewą ręką i zablokuj ramię w niskiej pozycji.'),
  ('step-3-3', 'beta-krakowski-desant-tomek', 3, 28.00, 50.00, 'LF', 'stopień', 'Postaw lewą stopę wysoko na gładkim stopniu pod odciągiem.'),
  ('step-3-4', 'beta-krakowski-desant-tomek', 4, 52.00, 22.00, 'RH', 'klamka', 'Wypchnij się z lewej nogi i strzel prawą ręką w stronę klamy pod stanowiskiem.'),

  -- Beta 4: Zimny Okap (Marta)
  ('step-4-1', 'beta-zimny-okap-marta', 1, 38.00, 84.00, 'LH', 'oblak', 'Start z siedzenia: lewa ręka na niskim oblaku, prawa ściska przeciwległą krawędź.'),
  ('step-4-2', 'beta-zimny-okap-marta', 2, 64.00, 70.00, 'RH', 'ścisk', 'Przełóż prawą rękę na szeroki ścisk w środku okapu i przyciśnij kciukiem.'),
  ('step-4-3', 'beta-zimny-okap-marta', 3, 72.00, 48.00, 'RF', 'stopień', 'Zahacz prawą piętę wysoko na krawędzi dachu, przenosząc ciężar na prawą stronę.'),
  ('step-4-4', 'beta-zimny-okap-marta', 4, 44.00, 24.00, 'LH', 'klamka', 'Wyjdź lewą ręką do klamy na rancie i płynnie przełóż ciało na top.'),

  -- Beta 5: Sokolikowy Kant (Piotr)
  ('step-5-1', 'beta-sokolikowy-kant-piotr', 1, 52.00, 78.00, 'RH', 'krawądka', 'Chwyć ostry granitowy kant prawą ręką w podchwycie na wysokości klatki.'),
  ('step-5-2', 'beta-sokolikowy-kant-piotr', 2, 66.00, 64.00, 'RF', 'stopień', 'Ustaw prawą stopę wysoko na tarciowej kryształowej półce na prawej ścianie.'),
  ('step-5-3', 'beta-sokolikowy-kant-piotr', 3, 46.00, 46.00, 'BODY', 'półka', 'Przenieś środek ciężkości nad prawą stopę, trzymając biodra przy samej skale.'),
  ('step-5-4', 'beta-sokolikowy-kant-piotr', 4, 38.00, 28.00, 'LH', 'krawądka', 'Spokojnie sięgnij lewą ręką do pozytywnej krawądki na lewo od kantu.'),

  -- Beta 6: Droga przez Płytę (Kasia)
  ('step-6-1', 'beta-droga-przez-plyte-kasia', 1, 40.00, 80.00, 'LF', 'stopień', 'Stań precyzyjnie czubkiem lewego buta na małym, ale pewnym wapiennym stopniu.'),
  ('step-6-2', 'beta-droga-przez-plyte-kasia', 2, 35.00, 60.00, 'LH', 'krawądka', 'Dociąż otwartą krawądkę lewą ręką i obniż łokieć blisko płyty.'),
  ('step-6-3', 'beta-droga-przez-plyte-kasia', 3, 62.00, 46.00, 'RH', 'krawądka', 'Przełóż prawą rękę na drobną krawądkę po prawej stronie płytkiej ryski.'),
  ('step-6-4', 'beta-droga-przez-plyte-kasia', 4, 48.00, 26.00, 'LH', 'dziurka', 'Wyprostuj nogi i wyjdź lewą ręką do wygodnej dwójki przed stanowiskiem.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO beta_votes (id, beta_id, user_id, created_at)
VALUES
  ('vote-1', 'beta-lewy-okap-kasia', 'user-tomek', '2025-05-12T15:00:00Z'),
  ('vote-2', 'beta-lewy-okap-kasia', 'user-marta', '2025-05-12T16:10:00Z'),
  ('vote-3', 'beta-lewy-okap-kasia', 'user-piotr', '2025-05-13T09:00:00Z'),
  ('vote-4', 'beta-lewy-okap-tomek', 'user-piotr', '2025-05-14T08:00:00Z'),
  ('vote-5', 'beta-krakowski-desant-tomek', 'user-kasia', '2025-05-05T11:20:00Z'),
  ('vote-6', 'beta-krakowski-desant-tomek', 'user-marta', '2025-05-06T12:00:00Z'),
  ('vote-7', 'beta-zimny-okap-marta', 'user-kasia', '2025-05-07T14:30:00Z'),
  ('vote-8', 'beta-zimny-okap-marta', 'user-tomek', '2025-05-08T10:15:00Z'),
  ('vote-9', 'beta-sokolikowy-kant-piotr', 'user-tomek', '2025-05-31T09:40:00Z'),
  ('vote-10', 'beta-droga-przez-plyte-kasia', 'user-marta', '2025-05-06T18:00:00Z')
ON CONFLICT (beta_id, user_id) DO NOTHING;

INSERT INTO comments (id, beta_id, user_id, body, created_at)
VALUES
  (
    'comment-1',
    'beta-lewy-okap-kasia',
    'user-marta',
    'Dzięki za ten patent! Podhaczenie palców w drugim kroku kompletnie odciążyło ręce i droga wreszcie puściła.',
    '2025-05-12T16:15:00Z'
  ),
  (
    'comment-2',
    'beta-lewy-okap-kasia',
    'user-tomek',
    'Nawet przy 181 cm ta wersja jest dużo bardziej oszczędna energetycznie niż mój strzał z oblaka.',
    '2025-05-13T13:05:00Z'
  ),
  (
    'comment-3',
    'beta-zimny-okap-marta',
    'user-kasia',
    'Potwierdzam, wysoka prawa pięta na kancie zmienia ten boulder z siłowego na czystą technikę.',
    '2025-05-07T14:35:00Z'
  ),
  (
    'comment-4',
    'beta-sokolikowy-kant-piotr',
    'user-tomek',
    'W chłodny dzień tarcie na tej kryształowej półce jest niesamowite. Świetny opis!',
    '2025-05-31T10:00:00Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_projects (
  id, user_id, route_id, status, priority, sessions_count, highpoint_note, target_date, created_at, updated_at
)
VALUES
  (
    'project-1',
    'user-kasia',
    'route-krakowski-desant',
    'close',
    1,
    4,
    'Spadłam z ostatniej klamy tuż pod łańcuchem po dobrym przejściu dwójek.',
    '2025-07-15',
    '2025-05-20T10:00:00Z',
    '2025-06-05T18:30:00Z'
  ),
  (
    'project-2',
    'user-kasia',
    'route-biala-dama',
    'working',
    1,
    2,
    'Wszystkie ruchy pojedynczo zrobione, trzeba połączyć kruks z wyjściem.',
    '2025-08-20',
    '2025-05-28T09:00:00Z',
    '2025-06-06T17:15:00Z'
  ),
  (
    'project-3',
    'user-kasia',
    'route-sokolikowy-kant',
    'planned',
    2,
    0,
    'Planowany wyjazd weekendowy w Sokoliki w lipcu.',
    '2025-07-26',
    '2025-06-01T12:00:00Z',
    '2025-06-01T12:00:00Z'
  ),
  (
    'project-4',
    'user-kasia',
    'route-lewy-okap',
    'sent',
    2,
    4,
    'Domknięte czystym RP po dopracowaniu podhaczenia palców.',
    '2025-05-15',
    '2025-05-01T08:30:00Z',
    '2025-05-11T19:05:00Z'
  ),
  (
    'project-5',
    'user-tomek',
    'route-czarownica-direct',
    'working',
    2,
    3,
    'Dolne ruchy z oblaków pewne, ćwiczę siłowe wyjście mantlowe.',
    '2025-09-10',
    '2025-06-02T14:00:00Z',
    '2025-06-07T16:40:00Z'
  ),
  (
    'project-6',
    'user-marta',
    'route-krolowa-rzedkowic',
    'planned',
    3,
    1,
    'Pierwsza wstawka rozpoznawcza — mocny ciąg wytrzymałościowy.',
    NULL,
    '2025-06-03T11:20:00Z',
    '2025-06-04T15:00:00Z'
  )
ON CONFLICT (user_id, route_id) DO NOTHING;

INSERT INTO crag_conditions (
  id, crag_id, user_id, rock_status, friction, crowd_level, temperature_c, notes, reported_at
)
VALUES
  (
    'cond-kobylanska-1',
    'crag-kobylanska',
    'user-kasia',
    'dry',
    'great',
    'moderate',
    16,
    'Suchy wapień od samego rana, lekki wiatr w dolinie i świetne tarcie na płytach.',
    '2025-06-08T08:30:00Z'
  ),
  (
    'cond-kobylanska-0',
    'crag-kobylanska',
    'user-tomek',
    'damp',
    'poor',
    'quiet',
    13,
    'Po nocnym deszczu dolne chwyty na Filarze jeszcze lekko wilgotne.',
    '2025-06-06T07:45:00Z'
  ),
  (
    'cond-podlesice-1',
    'crag-podlesice',
    'user-tomek',
    'dry',
    'great',
    'busy',
    18,
    'Góra Zborów całkowicie sucha, w południe sporo zespołów pod klasykami.',
    '2025-06-08T10:15:00Z'
  ),
  (
    'cond-rzedkowice-1',
    'crag-rzedkowice',
    'user-kasia',
    'dry',
    'good',
    'moderate',
    19,
    'Okiennik i Lewy Okap suche; po 14:00 robi się cieplej na południowych wystawach.',
    '2025-06-07T13:20:00Z'
  ),
  (
    'cond-sokoliki-1',
    'crag-sokoliki',
    'user-piotr',
    'dry',
    'great',
    'quiet',
    14,
    'Chłodny poranek w Rudawach — granit klei rewelacyjnie, pod Krzywą Turnią niemal pusto.',
    '2025-06-08T09:00:00Z'
  ),
  (
    'cond-zimny-dol-1',
    'crag-zimny-dol',
    'user-marta',
    'damp',
    'good',
    'quiet',
    15,
    'Górne krawędzie w okapach suche i z dobrym tarciem, dolne wyjścia lekko wilgotne po rosie.',
    '2025-06-07T16:10:00Z'
  ),
  (
    'cond-ciezkowice-1',
    'crag-ciezkowice',
    'user-marta',
    'wet',
    'poor',
    'quiet',
    17,
    'Po wczorajszej burzy piaskowiec wciąż nasiąknięty — prosimy wstrzymać się ze wspinaniem do przeschnięcia!',
    '2025-06-07T18:00:00Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO climbing_trips (
  id, crag_id, host_user_id, title, trip_date, meeting_time, departure_city,
  spots_total, min_grade_pl, max_grade_pl, style, gear_notes, description, status, created_at
)
VALUES
  (
    'trip-kobylanska-weekend',
    'crag-kobylanska',
    'user-kasia',
    'Poranny wspin sportowy w Kobylańskiej',
    '2025-07-12',
    '07:30',
    'Kraków',
    4,
    'VI',
    'VI.3',
    'sport',
    'Lina 70m, 14 ekspresów, kask i zestaw stanowiskowy.',
    'Wyruszamy wcześnie z Krakowa (Bronowice), żeby złapać cień i dobre tarcie na Filarze Pokutników oraz Płycie.',
    'open',
    '2025-06-08T11:00:00Z'
  ),
  (
    'trip-ciezkowice-boulders',
    'crag-ciezkowice',
    'user-marta',
    'Piaskowcowa sesja boulderowa w Ciężkowicach',
    '2025-07-19',
    '08:00',
    'Tarnów / Kraków',
    4,
    'VI.1',
    'VI.4+',
    'boulder',
    'Crashpady (mamy już 3), szczotki, magnezja w płynie.',
    'Całodniowy wypad na piaskowcowe bloki w rezerwacie i okolicznych sektorach. Chętnie podrzucę 2 osoby z Tarnowa lub po trasie z Krakowa.',
    'open',
    '2025-06-08T12:30:00Z'
  ),
  (
    'trip-sokoliki-trad',
    'crag-sokoliki',
    'user-piotr',
    'Granitowe rysy i kanty — weekend w Sokolikach',
    '2025-07-26',
    '07:00',
    'Wrocław',
    3,
    'V+',
    'VI.3+',
    'mixed',
    'Pełny set friendów 0.3–3, kości, lina połówkowa 60m, taśmy.',
    'Planujemy połączyć klasyki tradowe (Rysa Gorczyca) ze sportowymi kantami na Krzywej Turni. Wymagana umiejętność asekuracji dolnej.',
    'open',
    '2025-06-08T14:00:00Z'
  ),
  (
    'trip-podlesice-sport',
    'crag-podlesice',
    'user-tomek',
    'Szybkie popołudniowe wstawki na Górze Zborów',
    '2025-07-15',
    '15:30',
    'Katowice',
    2,
    'VI.2',
    'VI.4+',
    'sport',
    'Lina 60m, 12 ekspresów, przyrząd półautomatyczny.',
    'Wyjazd po pracy z Katowic na 3–4 godziny wspinania pod projekty na Białej Damie i Płycie Słońca.',
    'full',
    '2025-06-08T15:15:00Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO trip_participants (id, trip_id, user_id, role, gear_bringing, joined_at)
VALUES
  ('tp-1', 'trip-kobylanska-weekend', 'user-kasia', 'host', 'Lina 70m, 14 ekspresów', '2025-06-08T11:00:00Z'),
  ('tp-2', 'trip-kobylanska-weekend', 'user-tomek', 'climber', '10 ekspresów, zestaw zjazdowy', '2025-06-08T12:15:00Z'),
  ('tp-3', 'trip-ciezkowice-boulders', 'user-marta', 'host', '2 crashpady, szczotki', '2025-06-08T12:30:00Z'),
  ('tp-4', 'trip-ciezkowice-boulders', 'user-kasia', 'climber', '1 crashpad, termos z kawą', '2025-06-08T13:10:00Z'),
  ('tp-5', 'trip-sokoliki-trad', 'user-piotr', 'host', 'Set friendów 0.3–3, kości, lina połówkowa 60m', '2025-06-08T14:00:00Z'),
  ('tp-6', 'trip-sokoliki-trad', 'user-tomek', 'climber', 'Taśmy 120cm, 8 ekspresów, kask', '2025-06-08T14:45:00Z'),
  ('tp-7', 'trip-podlesice-sport', 'user-tomek', 'host', 'Lina 60m, 12 ekspresów', '2025-06-08T15:15:00Z'),
  ('tp-8', 'trip-podlesice-sport', 'user-piotr', 'climber', 'Grigri, 8 ekspresów, lina zapasowa', '2025-06-08T16:00:00Z')
ON CONFLICT (trip_id, user_id) DO NOTHING;
