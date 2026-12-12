/* =========================================================================
   ORBITAL INTERCEPTOR v1.2.0 — PLANETARY ATLAS, PROCEDURAL TEXTURES,
   INTERACTIVE TIMELINE DIORAMAS & EARTH CROWD CELEBRATION RENDERER
   ========================================================================= */
(function (global) {
  'use strict';

  const SOLAR_BODIES = [
    {
      id: 'sun',
      system: 'SOLAR',
      isStar: true,
      name: 'EL SOL',
      type: 'Estrella Enana Amarilla (G2V)',
      orbitR: 0,
      mapOrbit: 0,
      r: 36,
      gameR: 145,
      angle: 0,
      speed: 0,
      tex: 'SUN',
      color1: '#ffe47a',
      color2: '#ff6200',
      gravityLabel: '27.9 G',
      tempLabel: '5,778 K',
      researchCost: 300,
      lore: 'Corazón termonuclear de nuestro Sistema Solar. Incinera asteroides troyanos y sostiene las órbitas de los ocho planetas.',
      eras: [
        { label: '-4.6 Ga • Nebulosa Protosolar', color: '#fb923c', desc: 'Nube colosal de hidrógeno colapsando por gravedad hasta encender el núcleo.' },
        { label: '-4.5 Ga • Ignición Termonuclear', color: '#fde047', desc: 'Fusión de hidrógeno en helio liberando la primera luz del sistema.' },
        { label: 'Era Actual • Secuencia Principal', color: '#ffb72b', desc: 'Estabilidad magnética alimentando planetas y defendiendo la órbita contra troyanos.' },
        { label: '+5.0 Ga • Gigante Roja Futura', color: '#ef4444', desc: 'Expansión luminosa futura envolviendo las órbitas interiores en plasma dorado.' }
      ]
    },
    {
      id: 'mercury',
      system: 'SOLAR',
      name: 'MERCURIO',
      type: 'Planeta Rocoso Interior',
      orbitR: 205,
      mapOrbit: 56,
      r: 12,
      gameR: 16,
      angle: 0.5,
      speed: 0.72,
      tex: 'MERCURY',
      color1: '#cbd5e1',
      color2: '#475569',
      gravityLabel: '0.38 G',
      tempLabel: '-180° / 430°C',
      researchCost: 150,
      lore: 'El mundo más cercano al Sol, cubierto de antiguos cráteres de impacto y un gigantesco núcleo metálico.',
      eras: [
        { label: '-4.5 Ga • Mundo de Magma', color: '#f97316', desc: 'Esfera incandescente bombardeada por planetesimales cercanos al Sol.' },
        { label: '-3.9 Ga • Gran Bombardeo', color: '#94a3b8', desc: 'Impactos masivos tallan la cuenca Caloris en su corteza joven.' },
        { label: '-2.5 Ga • Contracción Tectónica', color: '#64748b', desc: 'El enfriamiento del núcleo arruga la superficie formando escarpes gigantes.' },
        { label: 'Presente • Desierto de Cráteres', color: '#cbd5e1', desc: 'Mundo silencioso sin atmósfera expuesto al viento solar directo.' }
      ]
    },
    {
      id: 'venus',
      system: 'SOLAR',
      name: 'VENUS',
      type: 'Planeta Invernadero Denso',
      orbitR: 290,
      mapOrbit: 84,
      r: 16,
      gameR: 22,
      angle: 2.1,
      speed: -0.50,
      tex: 'VENUS',
      color1: '#fcd34d',
      color2: '#b45309',
      gravityLabel: '0.90 G',
      tempLabel: '465 °C',
      researchCost: 200,
      lore: 'Envuelto en espesas nubes doradas de ácido sulfúrico con rotación retrógrada y presión aplastante.',
      eras: [
        { label: '-4.4 Ga • Océanos Primitivos', color: '#38bdf8', desc: 'Posibles mares templados antes de que el Sol aumentara su brillo.' },
        { label: '-3.0 Ga • Efecto Invernadero', color: '#fbbf24', desc: 'Evaporación oceánica atrapando calor extremo bajo vapor denso.' },
        { label: '-0.8 Ga • Rejuvenecimiento Volcánico', color: '#ef4444', desc: 'Mares de lava cubren casi toda la corteza planetaria.' },
        { label: 'Presente • Velo Ámbar', color: '#fcd34d', desc: 'Remolinos dorados de nubes ácidas rotando sobre volcanes eternos.' }
      ]
    },
    {
      id: 'earth',
      system: 'SOLAR',
      isEarth: true,
      name: 'TIERRA',
      type: 'Mundo Oceánico Habitable',
      orbitR: 385,
      mapOrbit: 114,
      r: 19,
      gameR: 25,
      angle: 3.4,
      speed: 0.38,
      tex: 'EARTH',
      color1: '#38bdf8',
      color2: '#15803d',
      gravityLabel: '1.00 G',
      tempLabel: '15 °C',
      researchCost: 0,
      lore: 'Nuestro hogar azul y base de la Estación Dyson Orbital. ¡Toca "Visitar Tierra" para ver a la humanidad celebrando tus hazañas!',
      eras: [
        { label: '-4.5 Ga • Tierra Hádica e Impacto Theia', color: '#fb923c', desc: 'Colisión titánica que funde el manto y da origen a nuestra Luna.' },
        { label: '-3.8 Ga • Océanos y Tectónica', color: '#0284c7', desc: 'Lluvias milenarias forman océanos azules y nacen las primeras células.' },
        { label: '-0.2 Ga • Continentes Vivos', color: '#22c55e', desc: 'Selvas verdes, atmósfera rica en oxígeno y explosión de vida compleja.' },
        { label: 'Presente • Era Dyson Orbital', color: '#38bdf8', desc: 'La humanidad y República Dominicana vigilan la órbita protegiendo el planeta.' }
      ]
    },
    {
      id: 'moon',
      system: 'SOLAR',
      isMoon: true,
      parentId: 'earth',
      name: 'LA LUNA',
      type: 'Satélite Natural Terrestre',
      orbitR: 32,
      mapOrbit: 26,
      r: 7,
      gameR: 28,
      angle: -0.65,
      speed: 1.9,
      tex: 'MOON',
      color1: '#f1f5f9',
      color2: '#64748b',
      gravityLabel: '0.16 G',
      tempLabel: '-130° / 120°C',
      researchCost: 120,
      lore: 'Nuestro satélite natural nacido del impacto de Theia. Estabiliza la inclinación de la Tierra, genera las mareas oceánicas y vigila nuestra órbita.',
      eras: [
        { label: '-4.49 Ga • Disco de Escombros Theia', color: '#fb923c', desc: 'Un anillo incandescente de roca vaporizada orbita la Tierra joven y comienza a fusionarse.' },
        { label: '-4.40 Ga • Océano de Magma Lunar', color: '#f97316', desc: 'Esfera de lava brillante que se enfría y queda acoplada mirando siempre hacia la Tierra.' },
        { label: '-3.80 Ga • Mares Basálticos y Tycho', color: '#94a3b8', desc: 'Impactos colosales llenan sus cuencas de basalto oscuro y tallan cráteres con rayos brillantes.' },
        { label: 'Presente • Guardián de Mareas', color: '#e2e8f0', desc: 'Faro plateado que impulsa los océanos terrestres y acompaña a la Estación Dyson.' }
      ]
    },
    {
      id: 'mars',
      system: 'SOLAR',
      name: 'MARTE',
      type: 'Planeta Desértico Rojo',
      orbitR: 480,
      mapOrbit: 144,
      r: 15,
      gameR: 20,
      angle: 5.1,
      speed: 0.30,
      tex: 'MARS',
      color1: '#fb7185',
      color2: '#9a3412',
      gravityLabel: '0.38 G',
      tempLabel: '-63 °C',
      researchCost: 220,
      lore: 'El planeta rojo de óxido de hierro, hogar del Monte Olimpo, cañones gigantes y casquetes polares congelados.',
      eras: [
        { label: '-4.1 Ga • Ríos y Lagos Antiguos', color: '#38bdf8', desc: 'Agua líquida esculpe deltas y valles profundos bajo un cielo azulado.' },
        { label: '-3.5 Ga • Gigantes Volcánicos', color: '#f97316', desc: 'Erupción colosal del Monte Olimpo inclina la corteza marciana.' },
        { label: '-2.0 Ga • Pérdida Magnética', color: '#c2410c', desc: 'El viento solar barre la atmósfera y congela el agua restante en los polos.' },
        { label: 'Presente • Desierto Oxidado', color: '#ea580c', desc: 'Dunas rojas, polvo férrico y hielo polar brillando en órbita.' }
      ]
    },
    {
      id: 'jupiter',
      system: 'SOLAR',
      name: 'JÚPITER',
      type: 'Gigante Gaseoso',
      orbitR: 610,
      mapOrbit: 178,
      r: 28,
      gameR: 39,
      angle: 1.25,
      speed: 0.21,
      tex: 'JUPITER',
      color1: '#fdba74',
      color2: '#9a3412',
      gravityLabel: '2.53 G',
      tempLabel: '-110 °C',
      researchCost: 300,
      lore: 'Coloso de gas rayado con la Gran Mancha Roja: un anticiclón más grande que la Tierra que desvía cometas del sistema interior.',
      eras: [
        { label: '-4.56 Ga • Núcleo Súper-Terrestre', color: '#eab308', desc: 'Acreción ultrarrápida atrapa enormes capas de hidrógeno y helio.' },
        { label: '-4.4 Ga • Gran Viraje Orbital', color: '#fb923c', desc: 'Migración gravitacional que limpia escombros y moldea el cinturón de asteroides.' },
        { label: '-0.5 Ga • Nacimiento Mancha Roja', color: '#dc2626', desc: 'Un súper huracán carmesí se estabiliza en su hemisferio sur.' },
        { label: 'Presente • Rey de los Gigantes', color: '#fdba74', desc: 'Bandas turbulentas de amoníaco y escudo gravitacional del Sistema Solar.' }
      ]
    },
    {
      id: 'saturn',
      system: 'SOLAR',
      name: 'SATURNO',
      type: 'Gigante Anillado',
      orbitR: 755,
      mapOrbit: 215,
      r: 24,
      gameR: 34,
      angle: 2.95,
      speed: -0.15,
      ring: true,
      tex: 'SATURN',
      color1: '#fde68a',
      color2: '#a16207',
      gravityLabel: '1.06 G',
      tempLabel: '-140 °C',
      researchCost: 340,
      lore: 'Adornado por espectaculares anillos de hielo cristalinamente brillantes en múltiples bandas y una atmósfera dorada.',
      eras: [
        { label: '-4.5 Ga • Gigante Dorado', color: '#facc15', desc: 'Condensación gaseosa temprana con lunas heladas orbitando.' },
        { label: '-0.4 Ga • Destrucción Lunar', color: '#bae6fd', desc: 'Una luna helada cruza el límite de Roche y se pulveriza en mil millones de fragmentos.' },
        { label: '-0.1 Ga • Disco de Anillos', color: '#e0f2fe', desc: 'Los escombros se aplanan formando anillos concéntricos luminosos.' },
        { label: 'Presente • Joya del Sistema', color: '#fde68a', desc: 'Bandas doradas suaves rodeadas de hielo espacial reluciente.' }
      ]
    },
    {
      id: 'uranus',
      system: 'SOLAR',
      name: 'URANO',
      type: 'Gigante Helado Inclinado',
      orbitR: 880,
      mapOrbit: 248,
      r: 20,
      gameR: 27,
      angle: 4.35,
      speed: 0.11,
      ring: true,
      tex: 'URANUS',
      color1: '#67e8f9',
      color2: '#0e7490',
      gravityLabel: '0.89 G',
      tempLabel: '-195 °C',
      researchCost: 360,
      lore: 'Gigante helado turquesa que gira completamente de lado (98°) con un delicado anillo vertical de hielo oscuro.',
      eras: [
        { label: '-4.5 Ga • Manto de Hielo', color: '#22d3ee', desc: 'Acreción de agua, metano y amoníaco congelados en la frontera exterior.' },
        { label: '-4.0 Ga • Gran Impacto Lateral', color: '#a5f3fc', desc: 'Un protoplaneta golpea a Urano inclinándolo 98 grados sobre su eje.' },
        { label: '-2.0 Ga • Estaciones Extremas', color: '#06b6d4', desc: 'Polos iluminados durante 42 años seguidos crean vientos helados.' },
        { label: 'Presente • Esfera Cian', color: '#67e8f9', desc: 'Bruma suave de metano azul-turquesa con anillo vertical cristalino.' }
      ]
    },
    {
      id: 'neptune',
      system: 'SOLAR',
      name: 'NEPTUNO',
      type: 'Gigante Helado Exterior',
      orbitR: 995,
      mapOrbit: 280,
      r: 20,
      gameR: 26,
      angle: 0.9,
      speed: 0.08,
      tex: 'NEPTUNE',
      color1: '#3b82f6',
      color2: '#1e3a8a',
      gravityLabel: '1.14 G',
      tempLabel: '-200 °C',
      researchCost: 400,
      lore: 'El mundo más distante y ventoso: un azul cobalto eléctrico azotado por tormentas oscuras de más de 2,000 km/h.',
      eras: [
        { label: '-4.5 Ga • Frontera Congelada', color: '#1d4ed8', desc: 'Nace más cerca del Sol antes de ser expulsado hacia el Cinturón de Kuiper.' },
        { label: '-4.0 Ga • Captura de Tritón', color: '#93c5fd', desc: 'Captura gravitacionalmente una gran luna retrógrada helada.' },
        { label: '-1.0 Ga • Vientos Supersónicos', color: '#60a5fa', desc: 'Calor interno desata las corrientes atmosféricas más veloces del sistema.' },
        { label: 'Presente • Guardián Cobalto', color: '#3b82f6', desc: 'Nubes blancas de cirros de metano sobre un océano gaseoso azul intenso.' }
      ]
    }
  ];

  const ALIEN_BODIES = [
    {
      id: 'xenosun',
      system: 'ALIEN',
      isStar: true,
      name: 'ESTRELLA XENO-SOL',
      type: 'Magnetar Violeta Hostil',
      orbitR: 0,
      mapOrbit: 0,
      r: 38,
      angle: 0,
      speed: 0,
      tex: 'XENO_SUN',
      color1: '#f43f5e',
      color2: '#7e22ce',
      gravityLabel: '44.0 G',
      tempLabel: '18,400 K',
      researchCost: 350,
      lore: 'Estrella artificialmente estabilizada por la civilización Xeno-Prime. Es la fuente de energía que fabrica asteroides troyanos hacia la Tierra. ¡Destrúyela tras conquistar sus 5 mundos!',
      eras: [
        { label: '-3.2 Ga • Núcleo Colapsado', color: '#a855f7', desc: 'Nace como estrella azul inestable rodeada de polvo de materia oscura.' },
        { label: '-1.5 Ga • Anillos Magnetar', color: '#e879f9', desc: 'Los Xeno-Prime envuelven la estrella en arneses gravitacionales.' },
        { label: '-0.2 Ga • Fábrica Troyana', color: '#f43f5e', desc: 'Comienza a expulsar asteroides infectados rumbo a otras dimensiones.' },
        { label: 'Presente • Objetivo Final', color: '#fb7185', desc: 'Vulnerable a una colisión planetaria en cadena disparada por el Cañón de Masa.' }
      ]
    },
    {
      id: 'kryllia',
      system: 'ALIEN',
      name: 'KRYLLIA OCEÁNICA',
      type: 'Planeta Océano de Plasma',
      orbitR: 320,
      mapOrbit: 78,
      r: 17,
      angle: 0.7,
      speed: 0.55,
      tex: 'ALIEN_OCEAN',
      color1: '#22d3ee',
      color2: '#0f172a',
      gravityLabel: '0.85 G',
      tempLabel: '34 °C',
      researchCost: 300,
      biome: {
        id: 'kryllia',
        label: 'OCÉANO DE PLASMA',
        gravity: 85,
        windX: 0,
        skyTop: '#021324',
        skyMid: '#0b3954',
        skyBot: '#087f8c',
        groundCol: '#094d66',
        groundRim: '#22d3ee',
        hazard: 'LIGHTNING',
        turretCount: 4,
        droneCount: 5,
        bossName: 'LEVIATÁN KRYLLIANO',
        bossHp: 210,
        bossShield: 2
      },
      lore: 'Mares bioluminiscentes recorridos por relámpagos iónicos. Sus torres marinas lanzan drones interceptores.',
      eras: [
        { label: '-2.8 Ga • Lluvia de Cometas', color: '#38bdf8', desc: 'Bombardeo de hielo exótico inunda el planeta de polo a polo.' },
        { label: '-1.4 Ga • Mares Bioluminiscentes', color: '#2dd4bf', desc: 'Microorganismos de plasma iluminan las corrientes nocturnas.' },
        { label: '-0.3 Ga • Cúpulas Submarinas', color: '#06b6d4', desc: 'Flotas alienígenas construyen plataformas energéticas flotantes.' },
        { label: 'Presente • Frente Oceánico', color: '#22d3ee', desc: 'Batalla sobre mares eléctricos bajo tormentas de plasma.' }
      ]
    },
    {
      id: 'pyrovega',
      system: 'ALIEN',
      name: 'PYRO-VEGA VOLCÁNICA',
      type: 'Súper-Mundo Magmático',
      orbitR: 490,
      mapOrbit: 120,
      r: 19,
      angle: 2.3,
      speed: -0.36,
      tex: 'ALIEN_VOLCANO',
      color1: '#fb923c',
      color2: '#450a0a',
      gravityLabel: '2.10 G',
      tempLabel: '1,180 °C',
      researchCost: 350,
      biome: {
        id: 'pyrovega',
        label: 'FORJA VOLCÁNICA (2.1x G)',
        gravity: 210,
        windX: 0,
        skyTop: '#160405',
        skyMid: '#450a0a',
        skyBot: '#9a3412',
        groundCol: '#2a0808',
        groundRim: '#fb923c',
        hazard: 'ERUPTION',
        turretCount: 5,
        droneCount: 4,
        bossName: 'TITÁN DE MAGMA',
        bossHp: 240,
        bossShield: 3
      },
      lore: 'Gravedad aplastante de 2.1G y corteza fracturada de obsidiana con géiseres de magma que forjan el blindaje enemigo.',
      eras: [
        { label: '-2.4 Ga • Corteza Fundida', color: '#ef4444', desc: 'Fuerzas de marea de Xeno-Sol derriten el manto metálico.' },
        { label: '-1.0 Ga • Ríos de Basalto', color: '#f97316', desc: 'Grietas incandescentes forman continentes de roca negra y fuego.' },
        { label: '-0.2 Ga • Fundición Bélica', color: '#fbbf24', desc: 'Instalación de hornos orbitales para armar naves invasoras.' },
        { label: 'Presente • Mundo Gravedad 2.1x', color: '#fb923c', desc: 'Usa bien los propulsores y el freno para combatir bajo gravedad doble.' }
      ]
    },
    {
      id: 'cristalis',
      system: 'ALIEN',
      name: 'CRISTALIS PRIME',
      type: 'Planeta Prisma Flotante',
      orbitR: 650,
      mapOrbit: 162,
      r: 18,
      angle: 3.9,
      speed: 0.25,
      ring: true,
      tex: 'ALIEN_CRYSTAL',
      color1: '#e879f9',
      color2: '#4c1d95',
      gravityLabel: '0.65 G',
      tempLabel: '-45 °C',
      researchCost: 400,
      biome: {
        id: 'cristalis',
        label: 'CIUDADELA DE CRISTAL',
        gravity: 65,
        windX: 0,
        skyTop: '#0d0424',
        skyMid: '#2e1065',
        skyBot: '#701a75',
        groundCol: '#3b0764',
        groundRim: '#e879f9',
        hazard: 'PRISM',
        turretCount: 4,
        droneCount: 6,
        bossName: 'ARCONTE PRISMA',
        bossHp: 230,
        bossShield: 3
      },
      lore: 'Baja gravedad con cristales gigantes resonantes que refractan energía violeta y anillos de diamante puro.',
      eras: [
        { label: '-3.0 Ga • Silicato Líquido', color: '#c084fc', desc: 'Núcleo rico en cuarzo bajo presiones extremas cristaliza todo el manto.' },
        { label: '-1.2 Ga • Agujas de Diamante', color: '#f0abfc', desc: 'Erupciones frías elevan montañas translúcidas hacia el espacio.' },
        { label: '-0.4 Ga • Red Láser', color: '#a855f7', desc: 'Defensas alienígenas usan los cristales como amplificadores de haces.' },
        { label: 'Presente • Bastión Prisma', color: '#e879f9', desc: 'Baja gravedad ideal para acrobacias entre meteoritos del agujero blanco.' }
      ]
    },
    {
      id: 'vexar',
      system: 'ALIEN',
      name: 'VEXAR TORMENTA',
      type: 'Gigante de Ciclones',
      orbitR: 810,
      mapOrbit: 205,
      r: 23,
      angle: 5.3,
      speed: -0.17,
      tex: 'ALIEN_STORM',
      color1: '#34d399',
      color2: '#064e3b',
      gravityLabel: '1.35 G',
      tempLabel: '92 °C',
      researchCost: 450,
      biome: {
        id: 'vexar',
        label: 'HURACÁN ESMERALDA',
        gravity: 115,
        windX: 95,
        skyTop: '#021a14',
        skyMid: '#064e3b',
        skyBot: '#047857',
        groundCol: '#052e25',
        groundRim: '#34d399',
        hazard: 'WIND',
        turretCount: 5,
        droneCount: 6,
        bossName: 'SEÑOR DEL VÓRTICE',
        bossHp: 260,
        bossShield: 3
      },
      lore: 'Atmósfera esmeralda con vientos laterales huracanados que desvían los disparos y desafían el control de vuelo.',
      eras: [
        { label: '-3.5 Ga • Tormenta Primigenia', color: '#10b981', desc: 'Nubes de neón atrapan descargas eléctricas globales sin cesar.' },
        { label: '-1.5 Ga • Súper-Ciclón Verde', color: '#34d399', desc: 'Un vórtice del tamaño de un continente gira permanentemente.' },
        { label: '-0.2 Ga • Flota Aérea', color: '#6ee7b7', desc: 'Interceptores Xeno-Prime patrullan los vientos huracanados.' },
        { label: 'Presente • Cielo Furioso', color: '#34d399', desc: 'Combate con vientos cruzados antes del asalto al núcleo final.' }
      ]
    },
    {
      id: 'xeno_core',
      system: 'ALIEN',
      name: 'NÚCLEO DREADNOUGHT',
      type: 'Capital Imperial Xeno-Prime',
      orbitR: 960,
      mapOrbit: 248,
      r: 22,
      angle: 1.5,
      speed: 0.12,
      ring: true,
      tex: 'ALIEN_CORE',
      color1: '#f43f5e',
      color2: '#1e062c',
      gravityLabel: '1.25 G',
      tempLabel: '210 °C',
      researchCost: 500,
      biome: {
        id: 'xeno_core',
        label: 'CAPITAL XENO-PRIME',
        gravity: 115,
        windX: 0,
        skyTop: '#03040f',
        skyMid: '#1a0b2e',
        skyBot: '#58112d',
        groundCol: '#1e0824',
        groundRim: '#c026d3',
        hazard: 'NONE',
        turretCount: 4,
        droneCount: 5,
        bossName: 'XENO-DREADNOUGHT SUPREMO',
        bossHp: 290,
        bossShield: 3
      },
      lore: 'La fortaleza capital donde aguarda el Xeno-Dreadnought con escudo hexagonal. Conquístala junto a los demás planetas para destruir Xeno-Sol.',
      eras: [
        { label: '-2.0 Ga • Roca Oscura', color: '#4c1d95', desc: 'Planeta rocoso helado en los confines del sistema rival.' },
        { label: '-0.9 Ga • Blindaje Planetario', color: '#9f1239', desc: 'Cubierto con placas de obsidiana y reactores de materia oscura.' },
        { label: '-0.1 Ga • Trono Dreadnought', color: '#f43f5e', desc: 'Sede del comando central que lanzó la invasión al multiverso.' },
        { label: 'Presente • Último Bastión', color: '#fb7185', desc: 'Solo los meteoritos del Agujero Blanco perforan su escudo jefe.' }
      ]
    }
  ];

  const ADMIN_UNIVERSE_KEY = 'orbital_interceptor_admin_universe_v130';

  const BIOME_DEFS = [
    { key: 'CUSTOM_ROCKY',    label: 'Rocoso / Cráteres',   tex: 'CUSTOM_ROCKY' },
    { key: 'CUSTOM_VOLCANIC', label: 'Volcánico / Magma',   tex: 'CUSTOM_VOLCANIC' },
    { key: 'CUSTOM_OCEANIC',  label: 'Oceánico',            tex: 'CUSTOM_OCEANIC' },
    { key: 'CUSTOM_GAS',      label: 'Gigante Gaseoso',     tex: 'CUSTOM_GAS' },
    { key: 'CUSTOM_ICE',      label: 'Helado',              tex: 'CUSTOM_ICE' },
    { key: 'CUSTOM_CRYSTAL',  label: 'Cristalino',          tex: 'CUSTOM_CRYSTAL' },
    { key: 'CUSTOM_ALIEN',    label: 'Alienígena',          tex: 'CUSTOM_ALIEN' }
  ];

  function loadCustomUniverse() {
    try {
      const raw = localStorage.getItem(ADMIN_UNIVERSE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          return {
            systems: Array.isArray(p.systems) ? p.systems : [],
            planets: Array.isArray(p.planets) ? p.planets : [],
            customHistories: (p.customHistories && typeof p.customHistories === 'object') ? p.customHistories : {}
          };
        }
      }
    } catch (_) {}
    return { systems: [], planets: [], customHistories: {} };
  }

  function saveCustomUniverse(uni) {
    try {
      localStorage.setItem(ADMIN_UNIVERSE_KEY, JSON.stringify({
        v: 130,
        systems: Array.isArray(uni.systems) ? uni.systems : [],
        planets: Array.isArray(uni.planets) ? uni.planets : [],
        customHistories: uni.customHistories || {}
      }));
    } catch (_) {}
  }

  function getCustomSystems() {
    return loadCustomUniverse().systems;
  }

  function getCustomPlanets() {
    return loadCustomUniverse().planets;
  }

  function getAllSystems() {
    const base = [
      { id: 'SOLAR', name: 'SISTEMA SOLAR', isCustom: false },
      { id: 'ALIEN', name: 'SISTEMA XENO-PRIME', isCustom: false }
    ];
    for (const sys of getCustomSystems()) {
      base.push({ ...sys, isCustom: true });
    }
    return base;
  }

  function buildCustomStarBody(sys) {
    return {
      id: 'star_' + sys.id,
      system: sys.id,
      isStar: true,
      isCustom: true,
      name: sys.starName || ('ESTRELLA ' + sys.name),
      type: 'Estrella Central Custom',
      orbitR: 0,
      mapOrbit: 0,
      r: 34,
      gameR: 120,
      angle: 0,
      speed: 0,
      tex: 'CUSTOM_STAR',
      color1: sys.starColor1 || '#fde047',
      color2: sys.starColor2 || '#f97316',
      atmoColor: sys.starColor1 || '#fb923c',
      gravityLabel: '32.0 G',
      tempLabel: '6,400 K',
      researchCost: 0,
      lore: `Estrella central del sistema personalizado ${sys.name}.`,
      eras: [
        { label: '-4.0 Ga • Ignición Estelar', color: sys.starColor1 || '#fde047', desc: 'Nacimiento luminoso de la estrella central del sistema custom.', fxType: 'SUPERNOVA' },
        { label: 'Presente • Secuencia Estable', color: sys.starColor2 || '#f97316', desc: 'Mantiene en órbita a todos los mundos creados en este sistema.', fxType: 'MAGMA' }
      ]
    };
  }

  function getBodiesForSystem(systemId) {
    const customPl = getCustomPlanets().filter(p => p.system === systemId);
    if (systemId === 'SOLAR') return SOLAR_BODIES.concat(customPl);
    if (systemId === 'ALIEN') return ALIEN_BODIES.concat(customPl);
    const sys = getCustomSystems().find(s => s.id === systemId);
    if (!sys) return SOLAR_BODIES.slice();
    return [buildCustomStarBody(sys)].concat(customPl);
  }

  function getAllBodies() {
    const uni = loadCustomUniverse();
    const stars = uni.systems.map(buildCustomStarBody);
    return SOLAR_BODIES.concat(ALIEN_BODIES, stars, uni.planets);
  }

  function addCustomSystem(sysInput) {
    const uni = loadCustomUniverse();
    const id = sysInput.id || ('sys_' + Date.now().toString(36));
    const obj = {
      id,
      name: String(sysInput.name || 'NUEVO SISTEMA').toUpperCase(),
      starName: String(sysInput.starName || ('SOL DE ' + (sysInput.name || 'CUSTOM'))).toUpperCase(),
      starColor1: sysInput.starColor1 || '#38bdf8',
      starColor2: sysInput.starColor2 || '#7e22ce',
      isCustom: true
    };
    const idx = uni.systems.findIndex(s => s.id === id);
    if (idx >= 0) uni.systems[idx] = obj; else uni.systems.push(obj);
    saveCustomUniverse(uni);
    return obj;
  }

  function deleteCustomSystem(systemId) {
    const uni = loadCustomUniverse();
    uni.systems = uni.systems.filter(s => s.id !== systemId);
    uni.planets = uni.planets.filter(p => p.system !== systemId);
    saveCustomUniverse(uni);
  }

  function addCustomPlanet(plInput) {
    const uni = loadCustomUniverse();
    const id = plInput.id || ('cpl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5));
    const rad = Math.max(8, Math.min(44, Number(plInput.r) || 18));
    const orbitR = Math.max(150, Math.min(1250, Number(plInput.orbitR) || 540));
    const mapOrbit = Math.round(45 + ((orbitR - 150) / 1100) * 235);
    const moonCount = Math.max(0, Math.min(3, parseInt(plInput.moonCount || 0, 10) || 0));
    const biome = BIOME_DEFS.find(b => b.key === plInput.biomeKey) || BIOME_DEFS[0];
    const obj = {
      id,
      isCustom: true,
      system: plInput.system || 'SOLAR',
      name: String(plInput.name || 'MUNDO CUSTOM').toUpperCase(),
      type: `${biome.label} • Custom`,
      biomeKey: biome.key,
      tex: biome.tex,
      orbitR,
      mapOrbit,
      r: rad,
      gameR: Math.round(rad * 1.45),
      angle: typeof plInput.angle === 'number' ? plInput.angle : (Math.random() * Math.PI * 2),
      speed: Number.isFinite(Number(plInput.speed)) ? Number(plInput.speed) : 0.28,
      color1: plInput.color1 || '#38bdf8',
      color2: plInput.color2 || '#1e3a8a',
      atmoColor: plInput.atmoColor || '#7dd3fc',
      ring: Boolean(plInput.ring),
      moonCount,
      gravityLabel: String(plInput.gravityLabel || '1.05 G'),
      tempLabel: String(plInput.tempLabel || '24 °C'),
      researchCost: 0,
      lore: String(plInput.lore || 'Planeta creado desde la Consola Admin con órbita y bioma personalizados.'),
      eras: Array.isArray(plInput.eras) && plInput.eras.length ? plInput.eras : [
        { label: '-3.5 Ga • Formación Protoplanetaria', color: plInput.color1 || '#38bdf8', desc: 'Acreción inicial de rocas, magma e impactos cósmicos.', fxType: biome.key === 'CUSTOM_VOLCANIC' ? 'MAGMA' : 'IMPACTS' },
        { label: '-1.2 Ga • Evolución del Bioma', color: plInput.atmoColor || '#10e890', desc: 'Estabilización de atmósfera, océanos o estructuras cristalinas.', fxType: biome.key === 'CUSTOM_OCEANIC' ? 'OCEANS' : 'CIVILIZATION' },
        { label: 'Presente • Colonia Orbital', color: plInput.color1 || '#fde047', desc: 'Integrado al Plano Estelar y protegido bajo la bandera de la flota.', fxType: 'DOMINICAN_FLAG' }
      ]
    };
    const idx = uni.planets.findIndex(p => p.id === id);
    if (idx >= 0) uni.planets[idx] = obj; else uni.planets.push(obj);
    saveCustomUniverse(uni);
    return obj;
  }

  function deleteCustomPlanet(planetId) {
    const uni = loadCustomUniverse();
    uni.planets = uni.planets.filter(p => p.id !== planetId);
    delete uni.customHistories[planetId];
    saveCustomUniverse(uni);
  }

  function setCustomHistory(bodyId, eras) {
    const uni = loadCustomUniverse();
    if (!eras || !eras.length) {
      delete uni.customHistories[bodyId];
    } else {
      uni.customHistories[bodyId] = eras.map(e => ({
        label: String(e.label || 'Era Custom'),
        color: e.color || '#38bdf8',
        desc: String(e.desc || ''),
        fxType: e.fxType || 'CIVILIZATION'
      }));
    }
    saveCustomUniverse(uni);
  }

  function exportUniverseJson() {
    return JSON.stringify(loadCustomUniverse(), null, 2);
  }

  function importUniverseJson(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') throw new Error('JSON inválido');
    const uni = loadCustomUniverse();
    if (Array.isArray(parsed.systems)) {
      for (const s of parsed.systems) {
        if (s && s.id && s.name) {
          const idx = uni.systems.findIndex(x => x.id === s.id);
          if (idx >= 0) uni.systems[idx] = s; else uni.systems.push(s);
        }
      }
    }
    if (Array.isArray(parsed.planets)) {
      for (const p of parsed.planets) {
        if (p && p.id && p.name) {
          const idx = uni.planets.findIndex(x => x.id === p.id);
          if (idx >= 0) uni.planets[idx] = p; else uni.planets.push(p);
        }
      }
    }
    if (parsed.customHistories && typeof parsed.customHistories === 'object') {
      uni.customHistories = { ...uni.customHistories, ...parsed.customHistories };
    }
    saveCustomUniverse(uni);
    return uni;
  }

  function createPlanetCatalogState(freeMode) {
    const map = {};
    for (const b of getAllBodies()) {
      map[b.id] = {
        researched: freeMode || b.isEarth || b.isCustom || b.researchCost === 0,
        conquered: false
      };
    }
    return map;
  }

  // Unified Procedural Planet Texture Renderer (used in live Orbit, Star Chart & Timelines!)
  function drawTexturedPlanet(ctx, body, x, y, r, time, optShadow = true, extraOpts = null) {
    ctx.save();
    ctx.translate(x, y);

    const tex = body.tex || 'ROCK';
    const tf = extraOpts && typeof extraOpts.terraform01 === 'number'
      ? Math.max(0, Math.min(1, extraOpts.terraform01))
      : Math.max(0, Math.min(1, body.terraform01 || 0));

    // Back half of rings (Saturn, Uranus, Cristalis, Xeno-Core)
    if (body.ring) {
      drawPlanetRings(ctx, body, r, false);
    }

    // Main spherical clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    // Base surface fill by planet texture
    if (tex === 'SUN' || tex === 'XENO_SUN') {
      const sg = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
      if (tex === 'SUN') {
        sg.addColorStop(0, '#fffdf0');
        sg.addColorStop(0.55, '#ffb72b');
        sg.addColorStop(1, '#ff5e00');
      } else {
        sg.addColorStop(0, '#fff1f2');
        sg.addColorStop(0.45, '#f43f5e');
        sg.addColorStop(1, '#581c87');
      }
      ctx.fillStyle = sg;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Solar convection cells
      for (let i = 0; i < 12; i++) {
        const a = i * 1.9 + time * 0.4;
        const d = r * (0.2 + (i % 4) * 0.18);
        ctx.fillStyle = tex === 'SUN' ? 'rgba(255, 250, 205, 0.25)' : 'rgba(232, 121, 249, 0.28)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tex === 'MERCURY') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#d6d3d1');
      g.addColorStop(0.6, '#78716c');
      g.addColorStop(1, '#292524');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Craters
      ctx.fillStyle = 'rgba(28, 25, 23, 0.42)';
      ctx.strokeStyle = 'rgba(231, 229, 228, 0.35)';
      ctx.lineWidth = Math.max(0.8, r * 0.05);
      const craters = [[-0.3, -0.2, 0.22], [0.28, 0.18, 0.26], [-0.1, 0.38, 0.16], [0.22, -0.34, 0.14]];
      for (const [cx, cy, cr] of craters) {
        ctx.beginPath();
        ctx.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    } else if (tex === 'VENUS') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.55, '#eab308');
      g.addColorStop(1, '#78350f');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Dense sulfuric swirl bands
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.38)';
      ctx.lineWidth = Math.max(1.5, r * 0.16);
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.ellipse(Math.sin(time * 0.4 + b) * r * 0.12, b * r * 0.32, r * 1.1, r * 0.18, 0.15, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (tex === 'EARTH') {
      const g = ctx.createRadialGradient(-r * 0.35, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#38bdf8');
      g.addColorStop(0.65, '#0369a1');
      g.addColorStop(1, '#082f49');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Continents rotating gently
      const rotShift = Math.sin(time * 0.22) * r * 0.28;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(-r * 0.28 + rotShift, -r * 0.15, r * 0.36, r * 0.24, 0.3, 0, Math.PI * 2);
      ctx.ellipse(r * 0.24 + rotShift * 0.8, r * 0.18, r * 0.28, r * 0.32, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.ellipse(r * 0.35 + rotShift, -r * 0.32, r * 0.22, r * 0.14, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // Polar ice caps
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath(); ctx.ellipse(0, -r * 0.9, r * 0.52, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, r * 0.9, r * 0.45, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      // Swirling white clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.15 - rotShift * 0.6, -r * 0.35, r * 0.55, r * 0.11, -0.1, 0, Math.PI * 2);
      ctx.ellipse(r * 0.18 + rotShift * 0.5, r * 0.28, r * 0.48, r * 0.1, 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (tex === 'MOON') {
      const g = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
      g.addColorStop(0, '#f8fafc');
      g.addColorStop(0.55, '#cbd5e1');
      g.addColorStop(1, '#475569');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Dark lunar maria (basalt plains)
      ctx.fillStyle = 'rgba(51, 65, 85, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.25, -r * 0.15, r * 0.36, r * 0.26, 0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.22, -r * 0.22, r * 0.26, r * 0.22, -0.3, 0, Math.PI * 2);
      ctx.ellipse(r * 0.08, r * 0.28, r * 0.3, r * 0.18, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // Craters + bright Tycho ejecta star
      ctx.fillStyle = 'rgba(30, 41, 59, 0.38)';
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = Math.max(0.7, r * 0.045);
      for (const [cx, cy, cr] of [[-0.35, 0.25, 0.15], [0.34, 0.12, 0.17], [0.02, -0.45, 0.12], [-0.12, 0.48, 0.14]]) {
        ctx.beginPath();
        ctx.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = Math.max(0.6, r * 0.03);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.12, r * 0.48);
        ctx.lineTo(-r * 0.12 + Math.cos(a) * r * 0.35, r * 0.48 + Math.sin(a) * r * 0.35);
        ctx.stroke();
      }
    } else if (tex === 'MARS') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, tf > 0.65 ? '#fdba74' : '#fb923c');
      g.addColorStop(0.55, tf > 0.65 ? '#b45309' : '#c2410c');
      g.addColorStop(1, '#431407');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Dark basalt regions & Valles Marineris scar
      ctx.fillStyle = 'rgba(69, 10, 10, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, r * 0.18, r * 0.42, r * 0.18, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = tf > 0.25 ? '#0284c7' : 'rgba(69, 10, 10, 0.68)';
      ctx.lineWidth = Math.max(1.2, r * (tf > 0.25 ? 0.12 : 0.09));
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.04);
      ctx.quadraticCurveTo(0, r * 0.12, r * 0.48, -r * 0.08);
      ctx.stroke();

      // Progressive Mars Terraforming overlays (0 -> 100%)
      if (tf > 0.05) {
        const rotShift = Math.sin(time * 0.24) * r * 0.22;
        if (tf > 0.22) {
          // Growing northern & southern liquid oceans
          const seaAlpha = Math.min(0.95, (tf - 0.2) / 0.55);
          ctx.fillStyle = `rgba(14, 165, 233, ${seaAlpha})`;
          ctx.beginPath();
          ctx.ellipse(rotShift * 0.6, -r * 0.48, r * (0.35 + tf * 0.45), r * (0.18 + tf * 0.22), 0.1, 0, Math.PI * 2);
          ctx.ellipse(-r * 0.24 + rotShift * 0.5, r * 0.28, r * (0.25 + tf * 0.35), r * (0.14 + tf * 0.18), -0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tf > 0.52) {
          // Spreading lush emerald forests & vegetation!
          const greenAlpha = Math.min(0.92, (tf - 0.5) / 0.42);
          ctx.fillStyle = `rgba(34, 197, 94, ${greenAlpha})`;
          ctx.beginPath();
          ctx.ellipse(-r * 0.32 + rotShift * 0.7, -r * 0.05, r * 0.34 * greenAlpha, r * 0.22 * greenAlpha, 0.25, 0, Math.PI * 2);
          ctx.ellipse(r * 0.28 + rotShift * 0.6, r * 0.18, r * 0.32 * greenAlpha, r * 0.25 * greenAlpha, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        // Illuminated human domes / colony lights along Mars terminator
        const domeCount = Math.min(5, Math.ceil(tf * 5));
        ctx.fillStyle = '#fde047';
        for (let di = 0; di < domeCount; di++) {
          const da = -0.7 + di * 0.38;
          ctx.beginPath();
          ctx.arc(Math.cos(da) * r * 0.42 + rotShift * 0.3, Math.sin(da) * r * 0.35, Math.max(1.1, r * 0.06), 0, Math.PI * 2);
          ctx.fill();
        }
        if (tf > 0.75) {
          // Swirling white oxygen/water clouds
          const cloudA = Math.min(0.48, (tf - 0.75) * 1.9);
          ctx.fillStyle = `rgba(255, 255, 255, ${cloudA})`;
          ctx.beginPath();
          ctx.ellipse(-r * 0.1 - rotShift * 0.7, -r * 0.32, r * 0.55, r * 0.1, -0.08, 0, Math.PI * 2);
          ctx.ellipse(r * 0.16 + rotShift * 0.6, r * 0.24, r * 0.46, r * 0.09, 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Polar ice caps (shrink slightly as melted into oceans, stay present)
      ctx.fillStyle = '#f8fafc';
      const capScale = Math.max(0.58, 1 - tf * 0.35);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.9, r * 0.38 * capScale, r * 0.12 * capScale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, r * 0.92, r * 0.3 * capScale, r * 0.1 * capScale, 0, 0, Math.PI * 2); ctx.fill();
    } else if (tex === 'JUPITER') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#ffedd5');
      g.addColorStop(0.6, '#d97706');
      g.addColorStop(1, '#78350f');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Horizontal storm cloud bands
      const bands = [
        { y: -0.62, h: 0.16, col: 'rgba(154, 52, 18, 0.65)' },
        { y: -0.32, h: 0.18, col: 'rgba(254, 243, 199, 0.55)' },
        { y: 0.02, h: 0.16, col: 'rgba(180, 83, 9, 0.62)' },
        { y: 0.34, h: 0.18, col: 'rgba(255, 237, 213, 0.52)' },
        { y: 0.64, h: 0.16, col: 'rgba(120, 53, 15, 0.65)' }
      ];
      for (const bd of bands) {
        ctx.fillStyle = bd.col;
        ctx.fillRect(-r, (bd.y - bd.h * 0.5) * r, r * 2, bd.h * r);
      }
      // Iconic Great Red Spot!
      const spotX = Math.sin(time * 0.35) * r * 0.35 + r * 0.15;
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fed7aa';
      ctx.lineWidth = Math.max(1, r * 0.05);
      ctx.beginPath();
      ctx.ellipse(spotX, r * 0.28, r * 0.24, r * 0.14, 0.08, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (tex === 'SATURN') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fef9c3');
      g.addColorStop(0.6, '#d97706');
      g.addColorStop(1, '#713f12');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.38)';
      ctx.fillRect(-r, -r * 0.45, r * 2, r * 0.18);
      ctx.fillRect(-r, r * 0.12, r * 2, r * 0.2);
      ctx.fillStyle = 'rgba(161, 98, 7, 0.4)';
      ctx.fillRect(-r, -r * 0.12, r * 2, r * 0.14);
    } else if (tex === 'URANUS') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#cffafe');
      g.addColorStop(0.55, '#22d3ee');
      g.addColorStop(1, '#155e75');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(-r * 0.15, -r, r * 0.25, r * 2);
    } else if (tex === 'NEPTUNE') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#60a5fa');
      g.addColorStop(0.55, '#1d4ed8');
      g.addColorStop(1, '#172554');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Dark Great Spot + White Methane Wisps
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.18 + Math.sin(time * 0.3) * r * 0.2, r * 0.15, r * 0.26, r * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(219, 234, 254, 0.65)';
      ctx.lineWidth = Math.max(1, r * 0.07);
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, -r * 0.28); ctx.lineTo(r * 0.4, -r * 0.22);
      ctx.moveTo(-r * 0.2, r * 0.45); ctx.lineTo(r * 0.6, r * 0.4);
      ctx.stroke();
    } else if (tex === 'ALIEN_OCEAN') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#67e8f9');
      g.addColorStop(0.55, '#0284c7');
      g.addColorStop(1, '#082f49');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Bioluminescent plasma currents
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.72)';
      ctx.lineWidth = Math.max(1.2, r * 0.08);
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * r * 0.2, Math.sin(time + i) * r * 0.2, r * 0.45, 0.2, 2.2);
        ctx.stroke();
      }
    } else if (tex === 'ALIEN_VOLCANO') {
      const g = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#450a0a');
      g.addColorStop(0.7, '#1c1917');
      g.addColorStop(1, '#09090b');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Glowing magma fissures
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = Math.max(1.3, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.3); ctx.lineTo(-r * 0.1, 0); ctx.lineTo(r * 0.6, -r * 0.4);
      ctx.moveTo(-r * 0.1, 0); ctx.lineTo(r * 0.35, r * 0.68);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (tex === 'ALIEN_CRYSTAL') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#f5d0fe');
      g.addColorStop(0.55, '#a21caf');
      g.addColorStop(1, '#2e1065');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Geometric crystal facets
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.2); ctx.lineTo(0, -r * 0.75); ctx.lineTo(r * 0.35, -r * 0.1);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, r * 0.4); ctx.lineTo(r * 0.4, r * 0.1); ctx.lineTo(r * 0.15, r * 0.8);
      ctx.closePath(); ctx.fill();
    } else if (tex === 'ALIEN_STORM') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#6ee7b7');
      g.addColorStop(0.55, '#047857');
      g.addColorStop(1, '#022c22');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Hurricane bands + neon eye
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.52)';
      ctx.lineWidth = Math.max(1.4, r * 0.14);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.35, r * 0.9, r * 0.16, 0, 0, Math.PI * 2);
      ctx.ellipse(0, r * 0.32, r * 0.9, r * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(Math.cos(time * 0.9) * r * 0.28, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (tex === 'CUSTOM_STAR') {
      const sg = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.45, body.color1 || '#fde047');
      sg.addColorStop(1, body.color2 || '#f97316');
      ctx.fillStyle = sg;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      for (let i = 0; i < 10; i++) {
        const a = i * 1.7 + time * 0.6;
        const d = r * (0.22 + (i % 3) * 0.2);
        ctx.fillStyle = 'rgba(255,255,255,0.26)';
        ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.16, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tex === 'CUSTOM_ROCKY') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, body.color1 || '#cbd5e1');
      g.addColorStop(0.6, body.color2 || '#475569');
      g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = 'rgba(15,23,42,0.42)';
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(0.8, r * 0.05);
      for (const [cx0, cy0, cr0] of [[-0.32, -0.18, 0.2], [0.28, 0.22, 0.24], [-0.08, 0.42, 0.15]]) {
        ctx.beginPath(); ctx.arc(cx0 * r, cy0 * r, cr0 * r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (tex === 'CUSTOM_VOLCANIC') {
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
      g.addColorStop(0, body.color2 || '#450a0a');
      g.addColorStop(0.75, '#1c1917');
      g.addColorStop(1, '#09090b');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = body.color1 || '#fb923c';
      ctx.lineWidth = Math.max(1.3, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.25); ctx.lineTo(-r * 0.1, 0.05 * r); ctx.lineTo(r * 0.65, -r * 0.35);
      ctx.moveTo(-r * 0.1, 0.05 * r); ctx.lineTo(r * 0.3, r * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-r * 0.1, 0.05 * r, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (tex === 'CUSTOM_OCEANIC') {
      const g = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
      g.addColorStop(0, body.color1 || '#38bdf8');
      g.addColorStop(0.65, body.color2 || '#0369a1');
      g.addColorStop(1, '#082f49');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      const sh = Math.sin(time * 0.3) * r * 0.2;
      ctx.beginPath(); ctx.ellipse(-r * 0.1 + sh, -r * 0.28, r * 0.55, r * 0.12, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.15 - sh, r * 0.32, r * 0.45, r * 0.1, 0.12, 0, Math.PI * 2); ctx.fill();
    } else if (tex === 'CUSTOM_GAS') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, body.color1 || '#fde68a');
      g.addColorStop(0.65, body.color2 || '#b45309');
      g.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      for (let b = -3; b <= 3; b++) {
        ctx.fillStyle = b % 2 === 0 ? 'rgba(255,255,255,0.24)' : 'rgba(0,0,0,0.2)';
        ctx.fillRect(-r, b * r * 0.26 - r * 0.08, r * 2, r * 0.16);
      }
      ctx.fillStyle = body.atmoColor || '#f43f5e';
      ctx.beginPath(); ctx.ellipse(Math.sin(time * 0.4) * r * 0.28, r * 0.22, r * 0.22, r * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    } else if (tex === 'CUSTOM_ICE') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#f8fafc');
      g.addColorStop(0.5, body.color1 || '#67e8f9');
      g.addColorStop(1, body.color2 || '#0e7490');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = Math.max(1, r * 0.05);
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.lineTo(r * 0.5, r * 0.2); ctx.moveTo(0, -r * 0.65); ctx.lineTo(-r * 0.2, r * 0.65); ctx.stroke();
    } else if (tex === 'CUSTOM_CRYSTAL') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, body.color1 || '#f0abfc');
      g.addColorStop(0.6, body.color2 || '#6b21a8');
      g.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.2); ctx.lineTo(0, -r * 0.78); ctx.lineTo(r * 0.38, -r * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(56,189,248,0.25)';
      ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.3); ctx.lineTo(r * 0.45, r * 0.08); ctx.lineTo(r * 0.1, r * 0.8); ctx.closePath(); ctx.fill();
    } else if (tex === 'CUSTOM_ALIEN') {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, body.color1 || '#34d399');
      g.addColorStop(0.6, body.color2 || '#064e3b');
      g.addColorStop(1, '#090212');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = body.atmoColor || '#fde047';
      ctx.lineWidth = Math.max(1.2, r * 0.08);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.52, time, time + Math.PI * 1.3); ctx.stroke();
      ctx.fillStyle = body.atmoColor || '#fde047';
      ctx.beginPath(); ctx.arc(Math.cos(time * 0.8) * r * 0.25, Math.sin(time * 0.8) * r * 0.25, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else {
      // ALIEN_CORE (Dreadnought Armor World)
      const g = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#9f1239');
      g.addColorStop(0.55, '#3b0764');
      g.addColorStop(1, '#090212');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = Math.max(1.2, r * 0.08);
      ctx.strokeRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1);
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle 3D terminator night-side crescent shadow
    if (optShadow && tex !== 'SUN' && tex !== 'XENO_SUN') {
      const sh = ctx.createLinearGradient(-r * 0.65, -r * 0.65, r * 0.85, r * 0.85);
      sh.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      sh.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      sh.addColorStop(1, 'rgba(2, 6, 23, 0.62)');
      ctx.fillStyle = sh;
      ctx.fillRect(-r, -r, r * 2, r * 2);
    }

    ctx.restore(); // end sphere clip

    // Atmospheric rim glow (Mars blooms into Earth-blue sky when terraformed; custom planets use atmoColor!)
    ctx.strokeStyle = body.tex === 'EARTH'
      ? 'rgba(125, 211, 252, 0.72)'
      : (body.tex === 'MARS' && tf > 0.18
        ? `rgba(56, 189, 248, ${(0.25 + tf * 0.65).toFixed(2)})`
        : (body.isCustom && body.atmoColor ? body.atmoColor : 'rgba(255, 255, 255, 0.24)'));
    ctx.lineWidth = Math.max(1.2, r * (body.tex === 'MARS' && tf > 0.4 ? 0.085 : 0.06));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Front half of rings
    if (body.ring) {
      drawPlanetRings(ctx, body, r, true);
    }

    // Orbiting custom moons (0..3)
    const moonCount = Number(body.moonCount) || 0;
    if (moonCount > 0 && !(extraOpts && extraOpts.skipMoons)) {
      for (let m = 0; m < moonCount; m++) {
        const mAng = time * (1.1 + m * 0.45) + m * 2.1;
        const mDist = r * (1.42 + m * 0.34);
        const mx = Math.cos(mAng) * mDist;
        const my = Math.sin(mAng) * mDist * 0.55;
        const mr = Math.max(2, r * 0.17);
        ctx.fillStyle = m % 2 === 0 ? '#e2e8f0' : (body.atmoColor || '#93c5fd');
        ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawPlanetRings(ctx, body, r, frontHalf) {
    ctx.save();
    const tilt = body.tex === 'URANUS' ? 1.42 : -0.34;
    ctx.rotate(tilt);
    const startA = frontHalf ? 0 : Math.PI;
    const endA = frontHalf ? Math.PI : Math.PI * 2;
    const ringCols = body.tex === 'SATURN'
      ? ['rgba(254, 243, 199, 0.72)', 'rgba(217, 119, 6, 0.45)', 'rgba(224, 242, 254, 0.58)']
      : (body.tex === 'URANUS'
        ? ['rgba(165, 243, 252, 0.55)']
        : (body.isCustom
          ? [body.atmoColor || 'rgba(125,211,252,0.68)', body.color1 || 'rgba(255,255,255,0.45)']
          : ['rgba(232, 121, 249, 0.62)', 'rgba(244, 63, 94, 0.45)']));
    const mults = body.tex === 'URANUS' ? [1.55] : [1.45, 1.72, 1.98];
    for (let i = 0; i < mults.length; i++) {
      ctx.strokeStyle = ringCols[i % ringCols.length];
      ctx.lineWidth = Math.max(1.5, r * (body.tex === 'SATURN' ? 0.16 : 0.1));
      ctx.beginPath();
      ctx.ellipse(0, 0, r * mults[i], r * mults[i] * 0.28, 0, startA, endA);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Helper for custom spheres inside dioramas
  function drawDioramaOrb(ctx, x, y, r, cTop, cMid, cBot) {
    const g = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.08, x, y, r);
    g.addColorStop(0, cTop);
    g.addColorStop(0.55, cMid);
    g.addColorStop(1, cBot);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMiniShip(ctx, x, y, ang, scale, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(scale, scale);
    ctx.fillStyle = col || '#e2e8f0';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-8, -8); ctx.lineTo(-4, 0); ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  const MARS_TERRAFORM_ERA = {
    label: 'Era Dyson • Marte Terraformado',
    color: '#10e890',
    desc: 'Cohetes de carga entregan chatarra espacial para construir cúpulas, torres atmosféricas y reactores que derriten el hielo y cubren Marte de océanos y bosques.'
  };

  function getBodyEras(body, sim) {
    if (!body) return [];
    const uni = loadCustomUniverse();
    const customList = uni.customHistories && uni.customHistories[body.id];
    if (Array.isArray(customList) && customList.length > 0) {
      return customList.slice();
    }
    const base = body.eras ? body.eras.slice() : [];
    if (body.id === 'mars' && sim && sim.marsTerraform && sim.marsTerraform.percent >= 100) {
      base.push(MARS_TERRAFORM_ERA);
    }
    return base;
  }

  function renderCustomEraFx(ctx, w, h, cx, cy, R, body, fxType, eraP, time, sim) {
    const tfOpt = body.id === 'mars' && sim && sim.marsTerraform
      ? { terraform01: (sim.marsTerraform.percent || 0) / 100 }
      : null;

    switch (fxType) {
      case 'MAGMA': {
        drawTexturedPlanet(ctx, body, cx, cy, R, time, true, tfOpt);
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx - R * 0.7, cy - R * 0.2);
        ctx.lineTo(cx - R * 0.1, cy + R * 0.1);
        ctx.lineTo(cx + R * 0.6, cy - R * 0.35);
        ctx.moveTo(cx - R * 0.1, cy + R * 0.1);
        ctx.lineTo(cx + R * 0.25, cy + R * 0.7);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 10; i++) {
          const t = (time * 1.1 + i * 0.18) % 1;
          const a = i * 0.63 + 0.3;
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f97316';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * R * (0.9 + t * 0.8), cy + Math.sin(a) * R * (0.9 + t * 0.8), 3 * (1 - t), 0, Math.PI * 2);
          ctx.fill();
        }
        return true;
      }
      case 'IMPACTS': {
        drawTexturedPlanet(ctx, body, cx, cy, R, time, true, tfOpt);
        for (let i = 0; i < 6; i++) {
          const ct = (time * 1.2 + i * 0.21) % 1;
          const sx = cx - R * 2.2 + ct * R * 1.45;
          const sy = cy - R * 1.35 + i * 22 + ct * R * 0.9;
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(sx - 18, sy - 10); ctx.lineTo(sx, sy); ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
          if (ct > 0.88) {
            ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(sx, sy, (ct - 0.88) * 140, 0, Math.PI * 2); ctx.stroke();
          }
        }
        return true;
      }
      case 'OCEANS': {
        drawTexturedPlanet(ctx, body, cx, cy, R, time, true, tfOpt);
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = 'rgba(14, 165, 233, 0.56)';
        for (let wv = -2; wv <= 2; wv++) {
          ctx.beginPath();
          ctx.ellipse(cx + Math.sin(time * 2 + wv) * 14, cy + wv * R * 0.34, R * 1.1, R * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, R * (1.08 + Math.sin(time * 3) * 0.03), 0, Math.PI * 2); ctx.stroke();
        return true;
      }
      case 'CIVILIZATION': {
        drawTexturedPlanet(ctx, body, cx, cy, R, time, true, tfOpt);
        for (let i = -2; i <= 2; i++) {
          const ang = -Math.PI * 0.5 + i * 0.36;
          const bx = cx + Math.cos(ang) * R * 0.98;
          const by = cy + Math.sin(ang) * R * 0.98;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.fillRect(bx - 1.5, by - 9, 3, 6);
        }
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.48, R * 0.45, -0.18, 0, Math.PI * 2); ctx.stroke();
        drawMiniShip(ctx, cx + Math.cos(time * 2.1) * R * 1.48, cy + Math.sin(time * 2.1) * R * 0.45, time * 2.1 + 1.5, 0.85, '#00f0ff');
        return true;
      }
      case 'DOMINICAN_FLAG': {
        drawTexturedPlanet(ctx, body, cx, cy, R, time, true, tfOpt);
        const fx = cx - 4, fy = cy - R;
        const wave = Math.sin(time * 5) * 3;
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(fx, fy + 6); ctx.lineTo(fx, fy - 48); ctx.stroke();
        ctx.fillStyle = '#002D62'; ctx.fillRect(fx, fy - 48 + wave * 0.2, 22, 13);
        ctx.fillStyle = '#CE1126'; ctx.fillRect(fx + 24, fy - 48 + wave * 0.4, 22, 13);
        ctx.fillStyle = '#CE1126'; ctx.fillRect(fx, fy - 33 + wave * 0.2, 22, 13);
        ctx.fillStyle = '#002D62'; ctx.fillRect(fx + 24, fy - 33 + wave * 0.4, 22, 13);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(fx, fy - 36 + wave * 0.3, 46, 4);
        ctx.fillRect(fx + 21, fy - 48 + wave * 0.3, 4, 28);
        return true;
      }
      case 'SUPERNOVA': {
        const pulse = 1 + Math.sin(time * 7) * 0.12 + eraP * 0.35;
        const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 2.2 * pulse);
        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.35, body.color1 || '#fde047');
        glow.addColorStop(0.7, 'rgba(244, 63, 94, 0.45)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(cx, cy, R * 2.2 * pulse, 0, Math.PI * 2); ctx.fill();
        drawTexturedPlanet(ctx, body, cx, cy, R * 0.85, time, false, tfOpt);
        const wave = (time * 0.85) % 1;
        ctx.strokeStyle = `rgba(254, 240, 138, ${1 - wave})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, R * (0.9 + wave * 1.45), 0, Math.PI * 2); ctx.stroke();
        return true;
      }
      default:
        return false;
    }
  }

  // Interactive Planet History Diorama (0.00 -> 1.00 across 4 or 5 unique eras per body!)
  function renderHistoryDiorama(ctx, w, h, body, progress01, time, sim) {
    const p = Math.max(0, Math.min(1, progress01));
    const cx = w * 0.5;
    const cy = h * 0.5;
    const eras = getBodyEras(body, sim);
    const totalEras = Math.max(1, eras.length);
    const eraIdx = Math.min(totalEras - 1, Math.floor(p * (totalEras - 0.001)));
    const eraP = Math.max(0, Math.min(1, p * totalEras - eraIdx));
    const era = eras[eraIdx] || { label: 'Presente', color: body.color1, desc: body.lore };
    const R = Math.min(w, h) * 0.24;

    // Deep cosmos background tinted per body & era
    const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, Math.max(w, h) * 0.8);
    if (body.system === 'ALIEN') {
      bg.addColorStop(0, eraIdx === 0 ? '#2b0938' : (eraIdx === 3 ? '#1e0b2e' : '#120b29'));
      bg.addColorStop(1, '#020208');
    } else {
      bg.addColorStop(0, eraIdx === 0 ? '#241008' : (eraIdx === 1 ? '#1a0c24' : '#06142a'));
      bg.addColorStop(1, '#02040b');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle parallax stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 65; i++) {
      ctx.globalAlpha = 0.22 + (i % 5) * 0.14;
      ctx.fillRect((i * 137 + time * 6) % w, (i * 223) % h, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;

    if (era && era.fxType && renderCustomEraFx(ctx, w, h, cx, cy, R, body, era.fxType, eraP, time, sim)) {
      return era;
    }

    if (body.isCustom) {
      drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
      return era;
    }

    switch (body.id) {
      case 'sun': {
        if (eraIdx === 0) {
          // -4.6 Ga • Nebulosa Protosolar: hydrogen gas collapsing into core
          const neb = ctx.createRadialGradient(cx, cy, 6, cx, cy, R * 2.5);
          neb.addColorStop(0, '#fef08a');
          neb.addColorStop(0.35, 'rgba(251, 146, 60, 0.55)');
          neb.addColorStop(0.75, 'rgba(180, 83, 9, 0.2)');
          neb.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = neb;
          ctx.beginPath(); ctx.arc(cx, cy, R * 2.5, 0, Math.PI * 2); ctx.fill();
          for (let i = 0; i < 48; i++) {
            const ang = (i / 48) * Math.PI * 6 + time * 1.1;
            const dist = R * (2.2 - eraP * 1.35) * (0.35 + (i % 7) * 0.11);
            ctx.fillStyle = i % 3 === 0 ? '#fde047' : '#fb923c';
            ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.65, 2.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
          }
          drawDioramaOrb(ctx, cx, cy, R * (0.25 + eraP * 0.35), '#ffffff', '#fb923c', '#7c2d12');
        } else if (eraIdx === 1) {
          // -4.5 Ga • Ignición Termonuclear: fusion shockwave + helium sparks
          const waveR = R * (0.8 + eraP * 2.1);
          ctx.strokeStyle = `rgba(254, 240, 138, ${1 - eraP * 0.7})`;
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(cx, cy, waveR, 0, Math.PI * 2); ctx.stroke();
          drawDioramaOrb(ctx, cx, cy, R * 0.92, '#ffffff', '#fde047', '#f97316');
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2 + time * 1.8;
            const d = R * (0.9 + ((time * 1.3 + i * 0.2) % 1) * 1.4);
            ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fde047';
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        } else if (eraIdx === 2) {
          // Era Actual • Secuencia Principal: magnetic loops + trojans burning
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.9, time, false);
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
          ctx.lineWidth = 3;
          for (let i = 0; i < 4; i++) {
            const a = i * (Math.PI * 0.5) + time * 0.3;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
            ctx.beginPath(); ctx.arc(R * 0.85, 0, R * 0.26, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
            ctx.restore();
          }
          // Trojan rock vaporizing in solar corona
          const tFly = (time * 0.5) % 1;
          const tx = cx + R * (2.3 - tFly * 1.35);
          const ty = cy - R * (0.9 - tFly * 0.55);
          ctx.fillStyle = tFly > 0.7 ? '#fde047' : '#f43f5e';
          ctx.beginPath(); ctx.arc(tx, ty, 5 * (1 - tFly * 0.6), 0, Math.PI * 2); ctx.fill();
        } else {
          // +5.0 Ga • Gigante Roja Futura: swells huge engulfing inner orbits!
          const swell = R * (1.15 + eraP * 0.75);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.setLineDash([5, 6]);
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.75, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          const rg = ctx.createRadialGradient(cx, cy, swell * 0.2, cx, cy, swell * 1.45);
          rg.addColorStop(0, '#fef08a'); rg.addColorStop(0.5, '#ef4444'); rg.addColorStop(1, 'rgba(127, 29, 29, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(cx, cy, swell * 1.45, 0, Math.PI * 2); ctx.fill();
          drawDioramaOrb(ctx, cx, cy, swell, '#fde047', '#ef4444', '#7f1d1d');
        }
        break;
      }

      case 'mercury': {
        // Scorching Sun edge on the left in all eras
        const sunRim = ctx.createRadialGradient(0, cy, 10, 0, cy, w * 0.34);
        sunRim.addColorStop(0, '#ffffff'); sunRim.addColorStop(0.35, 'rgba(251, 191, 36, 0.75)'); sunRim.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sunRim; ctx.fillRect(0, 0, w * 0.36, h);

        if (eraIdx === 0) {
          // -4.5 Ga • Mundo de Magma: scorching magma sphere + planetesimals
          drawDioramaOrb(ctx, cx + 16, cy, R, '#fef08a', '#ea580c', '#431407');
          for (let i = 0; i < 6; i++) {
            const pT = (time * 0.8 + i * 0.23) % 1;
            const ax = cx + 16 + Math.cos(i * 1.1) * R * (2.1 - pT * 1.1);
            const ay = cy + Math.sin(i * 1.1) * R * (1.8 - pT * 0.9);
            ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ax, ay, 4, 0, Math.PI * 2); ctx.fill();
          }
        } else if (eraIdx === 1) {
          // -3.9 Ga • Gran Bombardeo: meteors carving Caloris Basin
          drawDioramaOrb(ctx, cx + 16, cy, R, '#d6d3d1', '#78716c', '#292524');
          const impactP = (time * 0.9) % 1;
          ctx.strokeStyle = `rgba(251, 146, 60, ${1 - impactP})`;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx - 4, cy - 8, R * (0.15 + impactP * 0.42), 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(41, 37, 36, 0.65)';
          ctx.beginPath(); ctx.arc(cx - 4, cy - 8, R * 0.34, 0, Math.PI * 2); ctx.fill();
        } else if (eraIdx === 2) {
          // -2.5 Ga • Contracción Tectónica: shrinking metallic core + jagged cliffs (escarpes)
          drawDioramaOrb(ctx, cx + 16, cy, R * (1.03 - eraP * 0.08), '#cbd5e1', '#64748b', '#1e293b');
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)'; ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - R * 0.35, cy - R * 0.4); ctx.lineTo(cx + 8, cy - 10); ctx.lineTo(cx - 6, cy + R * 0.45);
          ctx.stroke();
          // Faint metallic core cutaway glow
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)'; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.arc(cx + 16, cy, R * 0.58, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        } else {
          // Presente • Desierto de Cráteres: direct solar wind streaming past cratered Mercury
          drawTexturedPlanet(ctx, body, cx + 16, cy, R, time, true);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)'; ctx.lineWidth = 1.8;
          for (let i = -3; i <= 3; i++) {
            const sx = ((time * 220 + i * 55) % w);
            const sy = cy + i * R * 0.38;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 48, sy); ctx.stroke();
          }
        }
        break;
      }

      case 'venus': {
        if (eraIdx === 0) {
          // -4.4 Ga • Océanos Primitivos: cool blue oceans & soft clouds
          drawDioramaOrb(ctx, cx, cy, R, '#7dd3fc', '#0284c7', '#082f49');
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.ellipse(cx - 12, cy - R * 0.3, R * 0.5, R * 0.12, 0.1, 0, Math.PI * 2); ctx.fill();
        } else if (eraIdx === 1) {
          // -3.0 Ga • Efecto Invernadero: boiling sea evaporating + trapped heat arrows
          drawDioramaOrb(ctx, cx, cy, R, '#fde047', '#d97706', '#451a03');
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.4;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + time * 0.5;
            const bounce = R * (0.95 + Math.abs(Math.sin(time * 4 + i)) * 0.25);
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * bounce, cy + Math.sin(a) * bounce, 4, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.14, 0, Math.PI * 2); ctx.stroke();
        } else if (eraIdx === 2) {
          // -0.8 Ga • Rejuvenecimiento Volcánico: lava rivers flooding whole crust
          drawDioramaOrb(ctx, cx, cy, R, '#78350f', '#450a0a', '#1c1917');
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3.2;
          for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(cx - R * 0.72, cy + i * R * 0.28);
            ctx.quadraticCurveTo(cx, cy + i * R * 0.18 + Math.sin(time * 3 + i) * 8, cx + R * 0.72, cy + i * R * 0.32);
            ctx.stroke();
          }
        } else {
          // Presente • Velo Ámbar: retrograde sulfuric swirls
          drawTexturedPlanet(ctx, body, cx, cy, R, -time * 1.6, true);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.24, -time * 1.2, -time * 1.2 + Math.PI * 1.4); ctx.stroke();
        }
        break;
      }

      case 'earth': {
        if (eraIdx === 0) {
          // -4.5 Ga • Tierra Hádica e Impacto Theia: Theia slams in & forms Moon!
          drawDioramaOrb(ctx, cx - 10, cy + 6, R * 0.92, '#fb923c', '#dc2626', '#450a0a');
          if (eraP < 0.45) {
            const k = eraP / 0.45;
            const tx = cx + R * 1.9 * (1 - k);
            const ty = cy - R * 1.4 * (1 - k);
            drawDioramaOrb(ctx, tx, ty, R * 0.42, '#cbd5e1', '#78716c', '#292524');
          } else {
            const k = (eraP - 0.45) / 0.55;
            for (let i = 0; i < 18; i++) {
              const a = (i / 18) * Math.PI * 2 + time * 1.3;
              const d = R * (1.2 + Math.sin(i) * 0.15);
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.5, 2.5, 0, Math.PI * 2); ctx.fill();
            }
            drawDioramaOrb(ctx, cx + R * (0.9 + k * 0.55), cy - R * 0.55, R * 0.25, '#f8fafc', '#94a3b8', '#334155');
          }
        } else if (eraIdx === 1) {
          // -3.8 Ga • Océanos y Tectónica: torrential rain filling blue oceans + first cells
          drawDioramaOrb(ctx, cx, cy, R, '#38bdf8', '#0284c7', '#082f49');
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)'; ctx.lineWidth = 1.6;
          for (let i = 0; i < 18; i++) {
            const rx = cx - R * 1.2 + ((i * 37) % (R * 2.4));
            const ry = ((time * 240 + i * 43) % h);
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
          }
          // Microscopic glowing cell rings
          ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
          for (let c = 0; c < 4; c++) {
            ctx.beginPath(); ctx.arc(cx + (c - 1.5) * 18, cy + Math.sin(time * 2 + c) * 14, 6, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (eraIdx === 2) {
          // -0.2 Ga • Continentes Vivos: lush green Earth + oxygen aura
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.14, 0, Math.PI * 2); ctx.stroke();
        } else {
          // Presente • Era Dyson Orbital: Earth + orbiting Dyson Station + radar sweep
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          const sa = time * 1.2;
          const sx = cx + Math.cos(sa) * R * 1.48;
          const sy = cy + Math.sin(sa) * R * 0.72;
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)'; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.48, R * 0.72, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#00f0ff'; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.strokeRect(sx - 10, sy - 4, 20, 8);
        }
        break;
      }

      case 'moon': {
        if (eraIdx === 0) {
          // -4.49 Ga • Disco de Escombros Theia: glowing debris ring around young Earth coalescing!
          drawDioramaOrb(ctx, cx - R * 0.85, cy, R * 0.62, '#fb923c', '#0284c7', '#082f49');
          for (let i = 0; i < 28; i++) {
            const a = (i / 28) * Math.PI * 2 + time * 1.4;
            const d = R * (1.15 - eraP * 0.25) + (i % 3) * 8;
            const rx = (cx - R * 0.85) + Math.cos(a) * d * 1.45;
            const ry = cy + Math.sin(a) * d * 0.48;
            ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#cbd5e1';
            ctx.beginPath(); ctx.arc(rx, ry, 2.5 + (i % 2), 0, Math.PI * 2); ctx.fill();
          }
          drawDioramaOrb(ctx, cx + R * 1.15, cy - R * 0.1, R * (0.18 + eraP * 0.26), '#fde047', '#fb923c', '#7c2d12');
        } else if (eraIdx === 1) {
          // -4.40 Ga • Océano de Magma Lunar: molten orange Moon tidally locked to Earth
          drawDioramaOrb(ctx, cx - R * 1.35, cy + R * 0.2, R * 0.42, '#7dd3fc', '#0284c7', '#082f49');
          drawDioramaOrb(ctx, cx + 24, cy, R * 0.88, '#fef08a', '#ea580c', '#450a0a');
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)'; ctx.setLineDash([5, 5]);
          ctx.beginPath(); ctx.moveTo(cx - R * 0.9, cy + R * 0.1); ctx.lineTo(cx - R * 0.4, cy); ctx.stroke();
          ctx.setLineDash([]);
        } else if (eraIdx === 2) {
          // -3.80 Ga • Mares Basálticos y Tycho: craters carving dark maria + glowing Tycho rays
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.92, time, true);
          const imp = (time * 0.95) % 1;
          ctx.strokeStyle = `rgba(255, 255, 255, ${1 - imp})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(cx - R * 0.12, cy + R * 0.42, R * (0.1 + imp * 0.5), 0, Math.PI * 2); ctx.stroke();
          if (imp < 0.35) {
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(cx - R * 0.12, cy + R * 0.42, 6, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Presente • Guardián de Mareas: silvery Moon pulling ocean tidal waves around Earth!
          drawDioramaOrb(ctx, cx - R * 0.82, cy, R * 0.65, '#38bdf8', '#0284c7', '#082f49');
          // Tidal ocean bulge ellipse aligned toward the Moon
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(cx - R * 0.82, cy, R * 0.84, R * 0.67, 0, 0, Math.PI * 2); ctx.stroke();
          const orbA = Math.sin(time * 0.9) * 0.22;
          const mx = cx + R * 1.15;
          const my = cy + Math.sin(orbA) * R * 0.55;
          drawTexturedPlanet(ctx, body, mx, my, R * 0.42, time, true);
        }
        break;
      }

      case 'mars': {
        const curTf = sim && sim.marsTerraform ? sim.marsTerraform.percent / 100 : 0;
        if (eraIdx === 0) {
          // -4.1 Ga • Ríos y Lagos Antiguos: blue sky & liquid rivers on Mars!
          drawDioramaOrb(ctx, cx, cy, R, '#fb923c', '#c2410c', '#431407');
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx - R * 0.5, cy - R * 0.3); ctx.quadraticCurveTo(cx, cy, cx + R * 0.45, cy + R * 0.35); ctx.stroke();
          ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.ellipse(cx + R * 0.32, cy + R * 0.38, R * 0.24, R * 0.12, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.6)'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.09, 0, Math.PI * 2); ctx.stroke();
        } else if (eraIdx === 1) {
          // -3.5 Ga • Gigantes Volcánicos: Olympus Mons colossal eruption!
          drawDioramaOrb(ctx, cx, cy, R, '#fb923c', '#9a3412', '#431407');
          ctx.fillStyle = '#7c2d12';
          ctx.beginPath(); ctx.moveTo(cx - 26, cy - R * 0.84); ctx.lineTo(cx, cy - R * 1.24); ctx.lineTo(cx + 26, cy - R * 0.84); ctx.closePath(); ctx.fill();
          for (let i = 0; i < 12; i++) {
            const pY = cy - R * 1.24 - ((time * 95 + i * 18) % 68);
            ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#ef4444';
            ctx.beginPath(); ctx.arc(cx + Math.sin(i + time * 4) * 14, pY, 4, 0, Math.PI * 2); ctx.fill();
          }
        } else if (eraIdx === 2) {
          // -2.0 Ga • Pérdida Magnética: solar wind stripping blue atmosphere + poles freeze
          drawDioramaOrb(ctx, cx, cy, R, '#ea580c', '#9a3412', '#431407');
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)'; ctx.lineWidth = 2;
          for (let i = -2; i <= 2; i++) {
            const wx = cx + R * 0.9 + ((time * 140 + i * 25) % 90);
            ctx.beginPath(); ctx.moveTo(wx, cy + i * 16); ctx.lineTo(wx + 24, cy + i * 18); ctx.stroke();
          }
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.88, R * 0.42, R * 0.14, 0, 0, Math.PI * 2); ctx.fill();
        } else if (eraIdx === 3) {
          // Presente • Desierto Oxidado (or live terraforming level!)
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true, { terraform01: curTf });
        } else {
          // Era 5 (Unlocked at 100%): Era Dyson • Marte Terraformado!
          // Animated cargo rockets dropping scrap -> bases & atmo towers -> blue rivers & emerald forests!
          const tfShow = Math.max(0.25, eraP);
          drawTexturedPlanet(ctx, body, cx, cy, R * 1.04, time, true, { terraform01: tfShow });

          // Glowing Habitat Domes perched along the top rim of Mars
          for (let d = -1; d <= 1; d++) {
            const dx = cx + d * R * 0.46;
            const dy = cy - R * 0.82 + Math.abs(d) * 10;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(dx, dy, 8, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Atmospheric pulse ring
            const pulse = (time * 1.4 + d * 0.4) % 1;
            ctx.strokeStyle = `rgba(16, 232, 144, ${1 - pulse})`;
            ctx.beginPath(); ctx.arc(dx, dy - 6, 4 + pulse * 18, 0, Math.PI * 2); ctx.stroke();
          }

          // Cargo rockets & constructor ships descending with scrap crates!
          for (let rIdx = 0; rIdx < 3; rIdx++) {
            const rt = (time * 0.55 + rIdx * 0.33) % 1;
            const sx = cx + (rIdx - 1) * R * 0.9;
            const sy = cy - R * 1.95 + rt * R * 1.05;
            drawMiniShip(ctx, sx, sy, Math.PI * 0.5, 0.85, '#fbbf24');
            // Flame thruster above downward rocket
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath(); ctx.arc(sx, sy - 12, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        }
        break;
      }

      case 'jupiter': {
        if (eraIdx === 0) {
          // -4.56 Ga • Núcleo Súper-Terrestre: solid core pulling gas ribbons
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2 + time * 1.6;
            const d = R * (1.9 - eraP * 0.7);
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(253, 186, 116, 0.55)' : 'rgba(254, 240, 138, 0.4)';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cx, cy, d, a, a + 0.6); ctx.stroke();
          }
          drawDioramaOrb(ctx, cx, cy, R * 0.56, '#fde68a', '#b45309', '#451a03');
        } else if (eraIdx === 1) {
          // -4.4 Ga • Gran Viraje Orbital: Jupiter migrating & clearing asteroid belt!
          const jx = cx + Math.sin(eraP * Math.PI) * -45;
          drawDioramaOrb(ctx, jx, cy, R * 0.96, '#ffedd5', '#d97706', '#78350f');
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2 + time * 0.8;
            const d = R * (1.45 + (i % 3) * 0.22);
            ctx.fillStyle = '#94a3b8';
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.58, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        } else if (eraIdx === 2) {
          // -0.5 Ga • Nacimiento Mancha Roja: swirling bands + forming crimson cyclone
          drawTexturedPlanet(ctx, body, cx, cy, R, time * 2.2, true);
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx + 8, cy + R * 0.28, R * (0.1 + Math.abs(Math.sin(time * 3)) * 0.18), 0, Math.PI * 2); ctx.stroke();
        } else {
          // Presente • Rey de los Gigantes: deflecting incoming comets gravitationally!
          drawTexturedPlanet(ctx, body, cx, cy, R * 1.05, time, true);
          const ct = (time * 0.65) % 1;
          const cometX = cx - R * 2.2 + ct * R * 3.4;
          const deflectY = cy - R * 0.55 - Math.pow(Math.max(0, ct - 0.3), 2) * 140;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(cometX, deflectY, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }

      case 'saturn': {
        if (eraIdx === 0) {
          // -4.5 Ga • Gigante Dorado + icy moons orbiting peacefully
          drawDioramaOrb(ctx, cx, cy, R * 0.9, '#fef9c3', '#d97706', '#713f12');
          for (let m = 0; m < 3; m++) {
            const ma = time * (0.8 + m * 0.3) + m * 2.1;
            const d = R * (1.45 + m * 0.3);
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath(); ctx.arc(cx + Math.cos(ma) * d, cy + Math.sin(ma) * d * 0.45, 5, 0, Math.PI * 2); ctx.fill();
          }
        } else if (eraIdx === 1) {
          // -0.4 Ga • Destrucción Lunar: icy moon shatters inside Roche Limit!
          drawDioramaOrb(ctx, cx, cy, R * 0.9, '#fef9c3', '#d97706', '#713f12');
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)'; ctx.setLineDash([5, 5]);
          ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.55, R * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          for (let s = 0; s < 26; s++) {
            const a = -0.5 + (s - 13) * 0.08 * (0.3 + eraP * 1.4);
            const d = R * 1.42 + Math.sin(s * 3) * 10 * eraP;
            ctx.fillStyle = '#bae6fd';
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.35, 2.5, 0, Math.PI * 2); ctx.fill();
          }
        } else if (eraIdx === 2) {
          // -0.1 Ga • Disco de Anillos: flattening icy shards into glowing concentric bands
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.92, time, true);
        } else {
          // Presente • Joya del Sistema: sparkling sunlit ice rings
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.95, time, true);
          for (let k = 0; k < 10; k++) {
            const ka = time * 1.4 + k * 0.63;
            const rx = cx + Math.cos(ka) * R * 1.65;
            const ry = cy + Math.sin(ka) * R * 0.46;
            if (Math.sin(time * 9 + k * 2) > 0.6) {
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
        break;
      }

      case 'uranus': {
        if (eraIdx === 0) {
          // -4.5 Ga • Manto de Hielo: upright cyan sphere collecting ice crystals
          drawDioramaOrb(ctx, cx, cy, R * 0.95, '#cffafe', '#22d3ee', '#155e75');
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2 + time;
            const d = R * (1.6 - eraP * 0.55);
            ctx.fillStyle = '#a5f3fc'; ctx.fillRect(cx + Math.cos(a) * d - 2, cy + Math.sin(a) * d - 2, 4, 4);
          }
        } else if (eraIdx === 1) {
          // -4.0 Ga • Gran Impacto Lateral: protoplanet strikes knocking axis to 98°!
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(eraP * 1.45);
          drawDioramaOrb(ctx, 0, 0, R * 0.95, '#cffafe', '#22d3ee', '#155e75');
          ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, -R * 1.3); ctx.lineTo(0, R * 1.3); ctx.stroke();
          ctx.restore();
          if (eraP < 0.6) {
            drawDioramaOrb(ctx, cx - R * 1.8 * (1 - eraP / 0.6), cy - R * 0.5, R * 0.28, '#cbd5e1', '#64748b', '#1e293b');
          }
        } else if (eraIdx === 2) {
          // -2.0 Ga • Estaciones Extremas: one blazing sunlit pole + frozen shadow pole
          drawDioramaOrb(ctx, cx, cy, R, '#cffafe', '#06b6d4', '#083344');
          const sunPol = ctx.createRadialGradient(cx - R * 0.65, cy, 4, cx - R * 0.65, cy, R * 0.9);
          sunPol.addColorStop(0, 'rgba(254, 240, 138, 0.75)'); sunPol.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sunPol; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(165, 243, 252, 0.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, -0.8, 0.8); ctx.stroke();
        } else {
          // Presente • Esfera Cian con anillo vertical 98°
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
        }
        break;
      }

      case 'neptune': {
        if (eraIdx === 0) {
          // -4.5 Ga • Frontera Congelada: migrating outward toward Kuiper rocks
          drawDioramaOrb(ctx, cx - 25 + eraP * 40, cy, R * 0.92, '#60a5fa', '#1d4ed8', '#172554');
          for (let i = 0; i < 12; i++) {
            ctx.fillStyle = '#93c5fd';
            ctx.fillRect(cx + R * 1.25 + (i % 4) * 18, cy - R + i * 16, 4, 4);
          }
        } else if (eraIdx === 1) {
          // -4.0 Ga • Captura de Tritón: Triton snared into retrograde orbit
          drawDioramaOrb(ctx, cx, cy, R * 0.95, '#60a5fa', '#1d4ed8', '#172554');
          const ta = -time * 1.8;
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)'; ctx.setLineDash([4, 5]);
          ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.65, R * 0.75, 0.2, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          drawDioramaOrb(ctx, cx + Math.cos(ta) * R * 1.65, cy + Math.sin(ta) * R * 0.75, R * 0.2, '#e0f2fe', '#93c5fd', '#1e3a8a');
        } else if (eraIdx === 2) {
          // -1.0 Ga • Vientos Supersónicos: 2,000 km/h white cirrus streaks
          drawDioramaOrb(ctx, cx, cy, R, '#60a5fa', '#1d4ed8', '#172554');
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 2.6;
          for (let i = -2; i <= 2; i++) {
            const xOff = ((time * 240 + i * 60) % (R * 1.6)) - R * 0.8;
            ctx.beginPath(); ctx.moveTo(cx + xOff - 16, cy + i * R * 0.28); ctx.lineTo(cx + xOff + 18, cy + i * R * 0.28); ctx.stroke();
          }
        } else {
          // Presente • Guardián Cobalto + Triton
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          const ta = -time * 1.5;
          drawDioramaOrb(ctx, cx + Math.cos(ta) * R * 1.55, cy + Math.sin(ta) * R * 0.6, R * 0.18, '#f8fafc', '#93c5fd', '#1e3a8a');
        }
        break;
      }

      case 'xenosun': {
        if (eraIdx === 0) {
          // -3.2 Ga • Núcleo Colapsado: unstable blue star in dark-matter tendrils
          drawDioramaOrb(ctx, cx, cy, R * (0.75 + Math.sin(time * 9) * 0.08), '#e0f2fe', '#3b82f6', '#3b0764');
          for (let i = 0; i < 8; i++) {
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, R * (1.2 + i * 0.14), time + i, time + i + 1.4); ctx.stroke();
          }
        } else if (eraIdx === 1) {
          // -1.5 Ga • Anillos Magnetar: Xeno-Prime ships locking hexagonal harness rings!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.9, time, false);
          ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.55, R * 0.5, 0.35, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.55, R * 0.5, -0.35, 0, Math.PI * 2); ctx.stroke();
          drawMiniShip(ctx, cx + Math.cos(time * 2) * R * 1.5, cy - R * 0.6, time * 2, 0.9, '#f43f5e');
        } else if (eraIdx === 2) {
          // -0.2 Ga • Fábrica Troyana: ejecting red trojan asteroids toward rifts!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.9, time, false);
          for (let i = 0; i < 6; i++) {
            const ft = (time * 0.75 + i * 0.17) % 1;
            const ax = cx + Math.cos(i * 0.9) * R * (0.9 + ft * 1.6);
            const ay = cy + Math.sin(i * 0.9) * R * (0.9 + ft * 1.6);
            ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Presente • Objetivo Final: cyan Mass-Driver target reticle & converging planet dots!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.95, time, false);
          ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.38, time, time + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 + time * 0.5;
            const d = R * (1.85 - ((time * 0.45) % 1) * 0.85);
            ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.65, 4.5, 0, Math.PI * 2); ctx.fill();
          }
        }
        break;
      }

      case 'kryllia': {
        if (eraIdx === 0) {
          // -2.8 Ga • Lluvia de Cometas: cyan ice comets flooding planet
          drawDioramaOrb(ctx, cx, cy, R, '#38bdf8', '#0284c7', '#082f49');
          for (let i = 0; i < 8; i++) {
            const ct = (time * 1.1 + i * 0.2) % 1;
            const px = cx - R * 1.6 + ct * R * 1.2 + i * 14;
            const py = cy - R * 1.4 + ct * R * 1.1;
            ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(px - 14, py - 12); ctx.lineTo(px, py); ctx.stroke();
          }
        } else if (eraIdx === 1) {
          // -1.4 Ga • Mares Bioluminiscentes: glowing teal microbial ocean currents
          drawTexturedPlanet(ctx, body, cx, cy, R, time * 1.4, true);
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.85)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, R * (1.06 + Math.sin(time * 4) * 0.04), 0, Math.PI * 2); ctx.stroke();
        } else if (eraIdx === 2) {
          // -0.3 Ga • Cúpulas Submarinas: glowing floating domes on ocean surface
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          for (let i = -1; i <= 1; i++) {
            ctx.fillStyle = '#22d3ee';
            ctx.beginPath(); ctx.arc(cx + i * R * 0.48, cy - R * 0.86 + Math.abs(i) * 8, 7, Math.PI, 0); ctx.fill();
          }
        } else {
          // Presente • Frente Oceánico: electric lightning + patrolling alien drones
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          if (Math.sin(time * 11) > 0.6) {
            ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(cx - 10, cy - R * 1.5); ctx.lineTo(cx + 8, cy - R * 1.15); ctx.lineTo(cx - 4, cy - R * 0.85); ctx.stroke();
          }
          drawMiniShip(ctx, cx + Math.cos(time * 2) * R * 1.4, cy - R * 0.5, time * 2, 0.8, '#f43f5e');
        }
        break;
      }

      case 'pyrovega': {
        if (eraIdx === 0) {
          // -2.4 Ga • Corteza Fundida: Xeno-Sol melting metallic mantle
          drawDioramaOrb(ctx, cx, cy, R, '#fef08a', '#ef4444', '#450a0a');
        } else if (eraIdx === 1) {
          // -1.0 Ga • Ríos de Basalto: black obsidian rock + glowing magma rivers
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
        } else if (eraIdx === 2) {
          // -0.2 Ga • Fundición Bélica: orbital foundry ring arming ships
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.5, R * 0.42, 0.15, 0, Math.PI * 2); ctx.stroke();
          drawMiniShip(ctx, cx + R * 1.3, cy - 8, -0.4, 0.9, '#fb923c');
        } else {
          // Presente • Mundo Gravedad 2.1x: heavy gravity rings & rising lava geyser
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.48)'; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.32, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.56, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
        break;
      }

      case 'cristalis': {
        if (eraIdx === 0) {
          // -3.0 Ga • Silicato Líquido: quartz core crystallizing under inward pressure
          drawDioramaOrb(ctx, cx, cy, R * 0.9, '#f5d0fe', '#c084fc', '#4c1d95');
          ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * R * 1.45, cy + Math.sin(a) * R * 1.45);
            ctx.lineTo(cx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05);
            ctx.stroke();
          }
        } else if (eraIdx === 1) {
          // -1.2 Ga • Agujas de Diamante: giant translucent spires jutting out!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.88, time, true);
          ctx.fillStyle = 'rgba(240, 171, 252, 0.72)';
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(R * 0.85, -7); ctx.lineTo(R * 1.36, 0); ctx.lineTo(R * 0.85, 7); ctx.closePath(); ctx.fill();
            ctx.restore();
          }
        } else if (eraIdx === 2) {
          // -0.4 Ga • Red Láser: crystal network bouncing purple/cyan laser beams!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.9, time, true);
          ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 5; i++) {
            const a = (i / 5) * Math.PI * 2 + time * 0.4;
            const px = cx + Math.cos(a) * R * 1.35;
            const py = cy + Math.sin(a) * R * 0.95;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        } else {
          // Presente • Bastión Prisma
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
        }
        break;
      }

      case 'vexar': {
        if (eraIdx === 0) {
          // -3.5 Ga • Tormenta Primigenia: emerald neon clouds flashing yellow-green arcs
          drawDioramaOrb(ctx, cx, cy, R, '#6ee7b7', '#047857', '#022c22');
          if (Math.sin(time * 12) > 0.3) {
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(cx - R * 0.5, cy - R * 0.3); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx + R * 0.45, cy - R * 0.15); ctx.stroke();
          }
        } else if (eraIdx === 1) {
          // -1.5 Ga • Súper-Ciclón Verde: continent-sized emerald spiral vortex!
          drawTexturedPlanet(ctx, body, cx, cy, R, time * 2.5, true);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 2.8);
          ctx.strokeStyle = 'rgba(167, 243, 208, 0.78)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, R * 0.55, 0, Math.PI * 1.5); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 1.5, Math.PI * 2.8); ctx.stroke();
          ctx.restore();
        } else if (eraIdx === 2) {
          // -0.2 Ga • Flota Aérea: squadrons banking in emerald crosswinds
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          for (let i = 0; i < 3; i++) {
            const sx = ((time * 140 + i * 95) % w);
            drawMiniShip(ctx, sx, cy - R * 0.9 + i * 55, 0, 0.85, '#34d399');
          }
        } else {
          // Presente • Cielo Furioso: fierce horizontal crosswind streaks
          drawTexturedPlanet(ctx, body, cx, cy, R, time, true);
          ctx.strokeStyle = 'rgba(110, 231, 183, 0.55)'; ctx.lineWidth = 2;
          for (let i = -3; i <= 3; i++) {
            const x = ((time * 260 + i * 70) % w);
            ctx.beginPath(); ctx.moveTo(x, cy + i * 28); ctx.lineTo(x + 56, cy + i * 28); ctx.stroke();
          }
        }
        break;
      }

      case 'xeno_core':
      default: {
        if (eraIdx === 0) {
          // -2.0 Ga • Roca Oscura: cold dark purple rock world
          drawDioramaOrb(ctx, cx, cy, R * 0.92, '#7c3aed', '#3b0764', '#090212');
        } else if (eraIdx === 1) {
          // -0.9 Ga • Blindaje Planetario: obsidian armor plates & red dark-matter reactors
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.94, time, true);
          ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3;
          ctx.strokeRect(cx - R * 0.72, cy - R * 0.72, R * 1.44, R * 1.44);
        } else if (eraIdx === 2) {
          // -0.1 Ga • Trono Dreadnought: giant crimson Dreadnought emerging!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.92, time, true);
          drawMiniShip(ctx, cx, cy - R * 1.28, Math.PI * 0.5, 1.8, '#9f1239');
        } else {
          // Presente • Último Bastión: hexagonal boss shield + White Hole meteors striking!
          drawTexturedPlanet(ctx, body, cx, cy, R * 0.96, time, true);
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.82)'; ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 6; i++) {
            const a = (i / 6) * Math.PI * 2 + time * 0.4;
            const px = cx + Math.cos(a) * R * 1.32;
            const py = cy + Math.sin(a) * R * 1.32;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          // White Hole gold meteor smashing toward shield
          const mt = (time * 0.85) % 1;
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(cx - R * 2.2 + mt * R * 1.1, cy - R * 0.6 + mt * R * 0.3, 6, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
    }

    return era;
  }

  // Interactive Earth Crowd Celebration Scene ("Visitar Tierra")
  function renderEarthCrowdScene(ctx, w, h, progress01, time) {
    const p = Math.max(0, Math.min(1, progress01));
    const groundY = h * 0.74;

    // Sky transitions with timeline from Golden Sunset Arrival -> Radiant Starry Fiesta Night
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    if (p < 0.45) {
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.55, '#1d4ed8');
      sky.addColorStop(1, '#fb923c');
    } else {
      sky.addColorStop(0, '#04091a');
      sky.addColorStop(0.55, '#0c2d59');
      sky.addColorStop(1, '#1e3a8a');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Coastal Skyline Silhouettes & Stadium Spotlights
    const buildings = [0.06, 0.14, 0.23, 0.34, 0.66, 0.77, 0.87, 0.94];
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < buildings.length; i++) {
      const bx = buildings[i] * w;
      const bh = 68 + (i % 3) * 34;
      ctx.fillRect(bx - 22, groundY - bh, 44, bh);
      // Lit windows
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#38bdf8';
      for (let wy = groundY - bh + 10; wy < groundY - 12; wy += 14) {
        ctx.fillRect(bx - 12, wy, 7, 6);
        ctx.fillRect(bx + 5, wy, 7, 6);
      }
      ctx.fillStyle = '#0f172a';
    }

    // Sweeping celebratory spotlights
    for (const sx of [w * 0.22, w * 0.78]) {
      const sw = Math.sin(time * 1.9 + sx) * 0.35;
      ctx.save();
      ctx.translate(sx, groundY);
      ctx.rotate(sw);
      const beam = ctx.createLinearGradient(0, 0, 0, -groundY);
      beam.addColorStop(0, 'rgba(56, 189, 248, 0.38)');
      beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
      ctx.lineTo(68, -groundY); ctx.lineTo(-68, -groundY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Hovering Hero Tug-Robot Descending Over the Crowd!
    const shipY = h * (0.28 + Math.sin(time * 2.4) * 0.03) - (1 - Math.min(1, p * 2.5)) * 90;
    const shipX = w * 0.5 + Math.sin(time * 1.1) * 18;
    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, 0); ctx.lineTo(8, -16); ctx.lineTo(-22, -14); ctx.lineTo(-22, 14); ctx.lineTo(8, 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath(); ctx.arc(10, 0, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Dominican & Celebration Fireworks
    if (p > 0.25) {
      const fwCols = ['#002D62', '#CE1126', '#FFFFFF', '#fde047', '#38bdf8'];
      for (let f = 0; f < 5; f++) {
        const fx = w * (0.18 + f * 0.16);
        const fy = h * (0.18 + (f % 2) * 0.12);
        const burst = (time * 1.4 + f * 0.35) % 1;
        ctx.fillStyle = fwCols[f % fwCols.length];
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const d = burst * 54;
          ctx.globalAlpha = 1 - burst;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * d, fy + Math.sin(a) * d, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Ground Plaza
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, groundY, w, 3);

    // Animated Cheering Crowd (waving arms, filming with glowing phones, camera flashes, Dominican flags!)
    const crowdCount = 19;
    const cheers = ['¡HÉROE!', '¡VIVA RD 🇩🇴!', '¡GRABANDO EN VIVO!', '¡WOOO!', '¡SALUDOS!', '¡LEYENDA!'];
    for (let i = 0; i < crowdCount; i++) {
      const px = (w * 0.07) + (i / (crowdCount - 1)) * (w * 0.86);
      const jump = Math.abs(Math.sin(time * (4.5 + (i % 3)) + i * 0.7)) * (6 + p * 8);
      const py = groundY + 12 - jump;
      const bodyCol = ['#38bdf8', '#f43f5e', '#fbbf24', '#10e890', '#e879f9'][i % 5];

      // Body & head
      ctx.fillStyle = bodyCol;
      ctx.fillRect(px - 6, py - 24, 12, 20);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(px, py - 31, 6, 0, Math.PI * 2); ctx.fill();

      // Waving / Filming Arms
      const wave = Math.sin(time * 9 + i) * 6;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px - 6, py - 20); ctx.lineTo(px - 14, py - 34 + wave);
      ctx.moveTo(px + 6, py - 20); ctx.lineTo(px + 14, py - 35 - wave);
      ctx.stroke();

      if (i % 3 === 0) {
        // Smartphone filming with screen glow & camera flash!
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 11, py - 42 - wave, 7, 10);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 12, py - 41 - wave, 5, 8);
        if (Math.sin(time * 14 + i * 3.1) > 0.88) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath(); ctx.arc(px + 14, py - 40 - wave, 11, 0, Math.PI * 2); ctx.fill();
        }
      } else if (i % 4 === 1) {
        // Mini Dominican Flag waving!
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(px - 14, py - 34 + wave); ctx.lineTo(px - 14, py - 50 + wave); ctx.stroke();
        ctx.fillStyle = '#002D62'; ctx.fillRect(px - 14, py - 50 + wave, 8, 5);
        ctx.fillStyle = '#CE1126'; ctx.fillRect(px - 6, py - 50 + wave, 8, 5);
        ctx.fillStyle = '#CE1126'; ctx.fillRect(px - 14, py - 44 + wave, 8, 5);
        ctx.fillStyle = '#002D62'; ctx.fillRect(px - 6, py - 44 + wave, 8, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px - 14, py - 45.5 + wave, 16, 2);
        ctx.fillRect(px - 7, py - 50 + wave, 2, 11);
      }

      // Floating cheer speech bubbles
      if (i % 4 === 2 && Math.sin(time * 2.5 + i) > -0.2) {
        const msg = cheers[(i + Math.floor(time * 0.7)) % cheers.length];
        ctx.font = '800 10px sans-serif';
        const tw = ctx.measureText(msg).width + 14;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(px - tw / 2, py - 66, tw, 18, 6) : ctx.fillRect(px - tw / 2, py - 66, tw, 18);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(msg, px, py - 54);
      }
    }

    const stages = [
      { label: 'Llegada Orbital', desc: 'El robot desciende sobre la costa mientras las sirenas anuncian el regreso.' },
      { label: 'Multitud Reunida', desc: 'Miles de personas salen con banderas y celulares apuntando al cielo.' },
      { label: '¡Gritos y Flashes!', desc: 'La gente grita de emoción, saluda sin parar y transmite en vivo.' },
      { label: 'Celebración Global', desc: 'Fuegos artificiales y orgullo nacional iluminan la Tierra entera.' }
    ];
    return stages[Math.min(3, Math.floor(p * 3.99))];
  }

  global.ORBITAL_V12 = {
    SOLAR_BODIES,
    ALIEN_BODIES,
    BIOME_DEFS,
    loadCustomUniverse,
    saveCustomUniverse,
    getCustomSystems,
    getCustomPlanets,
    getAllSystems,
    getBodiesForSystem,
    getAllBodies,
    addCustomSystem,
    deleteCustomSystem,
    addCustomPlanet,
    deleteCustomPlanet,
    setCustomHistory,
    exportUniverseJson,
    importUniverseJson,
    createPlanetCatalogState,
    getBodyEras,
    drawTexturedPlanet,
    renderHistoryDiorama,
    renderEarthCrowdScene
  };
})(window);
