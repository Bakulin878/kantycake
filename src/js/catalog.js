"use strict";

// Товары и цены с витрины продавца KantyCake на Flowwow.
const catalog = [
  {
    slug: "bento-maksi-s-vashim-dizaynom-8123",
    name: "Бенто 800 грамм с вашим дизайном", category: "bento", price: 2800,
    summary: "800 г", description: "Бенто на компанию до пяти человек. Оформление можно согласовать с Аделиной. В комплекте свеча, ложечка и открытка.", fixedFilling: "Красный бархат",
  },
  {
    slug: "slivochnaya-karamel-2390",
    name: "Сливочная карамель", category: "desserts", price: 500,
    summary: "100 г", description: "Сливочная карамель в банке. Хранится в холодильнике до 10 дней.",
  },
  {
    slug: "bento-tort-s-vashim-dizaynom-4147",
    name: "Бенто-торт с вашим дизайном", category: "bento", price: 2000,
    summary: "450 г", description: "Мини-торт с оформлением по вашему эскизу. Надпись или рисунок можно указать в пожеланиях к заявке.", fixedFilling: "Красный бархат",
  },
  {
    slug: "bento-tort-na-noviy-god-7014",
    name: "Бенто-торт с елкой", category: "bento", price: 2000,
    seasonal: true, summary: "450 г", fixedFilling: "Красный бархат",
  },
  {
    slug: "kakaobombochka-s-marshmellou",
    name: "Какаобомбочка с маршмеллоу", category: "desserts", price: 600,
    summary: "100 г",
  },
  {
    slug: "tort-na-noviy-god-6245",
    name: "Торт на новый год", category: "cakes", price: 5000,
    section: "christmas", seasonal: true, summary: "10 порций", description: "Торт на 10 порций с новогодним оформлением.", fillings: ["Красный бархат классический","Красный бархат с клубникой","Сникерс с арахисом и карамелью"],
  },
  {
    slug: "tort-novogodniy-9958",
    name: "Торт новогодний", category: "cakes", price: 5000,
    section: "christmas", seasonal: true, summary: "10 порций", description: "Торт на 10 порций с праздничным декором.", fillings: ["Красный бархат классический","Красный бархат с клубникой","Сникерс с арахисом и карамелью"],
  },
  {
    slug: "prazdnichniy-nabor-k-novomu-go",
    name: "Праздничный набор к новому году", category: "sets", price: 2200,
    seasonal: true, box: true, summary: "350 г",
  },
  {
    slug: "pirozhnoe-kartoshka-mandariny-2906",
    name: "Новогоднее Пирожное «картошка» мандарины", category: "sets", price: 750,
    section: "christmas", seasonal: true, box: true, summary: "150 г", description: "Пирожные «Картошка» в шоколадной оболочке, оформленные как мандарины.",
  },
  {
    slug: "bento-happy-new-year-9471",
    name: "Бенто happy new year", category: "bento", price: 2000,
    seasonal: true, summary: "450 г", fixedFilling: "Красный бархат",
  },
  {
    slug: "novogodniy-bento-1479",
    name: "Бенто новогодний", category: "bento", price: 2200,
    section: "christmas", seasonal: true, summary: "450 г", description: "Бенто на 1–3 порции. Декор можно изменить. В комплекте свеча, ложечка и открытка.", fixedFilling: "Красный бархат",
  },
  {
    slug: "pirozhnoe-kartoshka-v-vide-man",
    name: "Пирожное картошка в виде мандаринок", category: "desserts", price: 1500,
    box: true, summary: "320 г",
  },
  {
    slug: "kapkeyki-na-noviy-god-1380",
    name: "Капкейки на Новый год", category: "cupcakes", price: 4500,
    seasonal: true, box: true, summary: "900 г", fillings: ["Классический крем-чиз","Клубничная","Вишневая","Карамельно-банановая","Карамельно-ореховая"],
  },
  {
    slug: "bento-na-noviy-god-6532",
    name: "Бенто на Новый год", category: "bento", price: 2200,
    section: "christmas", seasonal: true, summary: "450 г", fillings: ["Красный бархат","Сникерс с арахисом и карамелью"],
  },
  {
    slug: "bento-tort-na-noviy-god-4194",
    name: "Бенто торт на Новый год", category: "bento", price: 2200,
    section: "christmas", seasonal: true, summary: "450 г", fillings: ["Красный бархат","Сникерс с арахисом и карамелью"],
  },
  {
    slug: "kapkeyki-6-sht-na-noviy-god-2738",
    name: "Капкейки 6 шт на Новый год", category: "cupcakes", price: 3000,
    seasonal: true, box: true, summary: "6 капкейков · 600 г", fillings: ["Классический крем-чиз","Клубничная","Вишневая","Карамельно-банановая","Карамельно-ореховая"],
  },
  {
    slug: "bento-i-kapkeyki-na-noviy-god-3022",
    name: "Бенто и капкейки на Новый год", category: "sets", price: 3800,
    seasonal: true, box: true, summary: "650 г",
  },
  {
    slug: "merengoviy-rulet-novogodniy-9207",
    name: "Меренговый рулет новогодний", category: "desserts", price: 3000,
    seasonal: true, summary: "700 г", fillings: ["Бананы","Клубника"],
  },
  {
    slug: "bento-tort-krasniy-barhat-2087",
    name: "Бенто-торт «красный бархат»", category: "bento", price: 2000,
    summary: "450 г", fixedFilling: "Красный бархат",
  },
  {
    slug: "bento-tort-snikers-4319",
    name: "Бенто торт любимому человеку", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-s-krysami-3371",
    name: "Бенто торт с крысами", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-na-2-mesyaca",
    name: "Бенто-торт на месяц ребенку", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-8135",
    name: "Бенто-торт на годовщину", category: "bento", price: 2200,
    summary: "450 г",
  },
  {
    slug: "bento-tort-na-godovshchinu-8319",
    name: "Бенто-торт для любимой", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-s-korgi-5490",
    name: "Бенто торт с корги", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-s-dnyom-rozhdeniya-9081",
    name: "Бенто торт «с днём рождения»", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-happy-birthday-4063",
    name: "Бенто-торт happy birthday", category: "bento", price: 2100,
    summary: "450 г",
  },
  {
    slug: "bento-tort-lyubimomu-uchi-8928",
    name: "Бенто-торт любимому учителю", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-ya-budu-lyubit-5682",
    name: "Бенто-торт я буду любить тебя вечно", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-pupsik-bez-paniki-t",
    name: "Бенто торт пупсик без паники ты не старенький", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-pokoryay-etot--8928",
    name: "Бенто-торт покоряй этот мир дальше", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-krasivaya-zhenshchi",
    name: "Бенто торт любимой женщине принцессе королеве", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-dlya-lyubimogo-1498",
    name: "Бенто торт для любимой", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-dlya-druga-2315",
    name: "Бенто с пивом", category: "bento", price: 2000,
    summary: "450 г",
  },
  {
    slug: "bento-tort-love-you-8600",
    name: "Бенто торт love you", category: "bento", price: 2000,
    summary: "450 г", fixedFilling: "Красный бархат",
  },
  {
    slug: "bento-tort-i-kapkeyki-dlya-lyu",
    name: "Бенто-торт и капкейки с BMW", category: "sets", price: 3000,
    box: true, summary: "700 г",
  },
  {
    slug: "bento-i-kapkeyki-s-dnyom-rozhd",
    name: "Бенто и капкейки my love", category: "sets", price: 3000,
    box: true, summary: "700 г",
  },
  {
    slug: "bento-tort-i-kapkeyki-dly-1091",
    name: "Бенто-торт и капкейки для мамы", category: "sets", price: 3900,
    box: true, summary: "950 г",
  },
  {
    slug: "bento-tort-i-5-kapkeykov--9883",
    name: "Набор бенто и капкейков на день рождения", category: "sets", price: 3500,
    box: true, summary: "950 г",
  },
  {
    slug: "bento-i-5-kapkeykov-4374",
    name: "Бенто и 5 капкейков", category: "sets", price: 3700,
    box: true, summary: "Бенто и 5 капкейков · 950 г",
  },
  {
    slug: "nabor-desertov-prepodavatelyu",
    name: "Набор десертов учителю", category: "sets", price: 3800,
    box: true, summary: "800 г",
  },
  {
    slug: "bento-i-kapkeyki-mame-1248",
    name: "Бенто и капкейки маме", category: "sets", price: 2800,
    box: true, summary: "650 г",
  },
  {
    slug: "bento-i-kapkeyki-luchshemu-muz",
    name: "Бенто и капкейки лучшему мужчине", category: "sets", price: 3900,
    box: true, summary: "950 г", fillings: ["Красный бархат классический","Сникерс с арахисом и карамелью"],
  },
  {
    slug: "bento-i-kapkeyki-na-14-fe-9299",
    name: "Бенто и капкейки с ягодами учителю", category: "sets", price: 3000,
    box: true, summary: "650 г", fillings: ["Красный бархат классический","Сникерс с арахисом и карамелью"],
  },
  {
    slug: "kapkeyki-krasniy-barhat-4700",
    name: "Капкейки «красный бархат» маме", category: "cupcakes", price: 1800,
    box: true, summary: "400 г",
  },
  {
    slug: "kapkeyki-dlya-nachalnika-2829",
    name: "Капкейки для мужчины", category: "cupcakes", price: 2800,
    box: true, summary: "600 г",
  },
  {
    slug: "kapkeyki-s-yagodami-6692",
    name: "Капкейки с ягодами маме", category: "cupcakes", price: 1800,
    box: true, summary: "400 г",
  },
  {
    slug: "kapkeyki-na-8-marta-6696",
    name: "Капкейки на 8 марта", category: "cupcakes", price: 2800,
    box: true, summary: "600 г",
  },
  {
    slug: "kapkeyki-6821",
    name: "Капкейки учителю", category: "cupcakes", price: 2200,
    box: true, summary: "600 г",
  },
  {
    slug: "kapkeyki-s-lyubovyu-3972",
    name: "Капкейки люблю маме", category: "cupcakes", price: 1800,
    box: true, summary: "400 г",
  },
  {
    slug: "kapkeyki-9-shtuk-2963",
    name: "Капкейки 9 штук", category: "cupcakes", price: 4000,
    box: true, summary: "9 капкейков · 900 г",
  },
  {
    slug: "kapkeyki-na-1-sentyabrya-9612",
    name: "Капкейки на 1 сентября", category: "cupcakes", price: 2800,
    box: true, summary: "600 г",
  },
  {
    slug: "kapkeyk-1-shtuka",
    name: "Капкейк 1 штука", category: "cupcakes", price: 500,
    minimum: 4, summary: "100 г за штуку · от 4 шт.", description: "Цена за один капкейк. Минимальный заказ — четыре штуки.", fixedFilling: "Красный бархат",
  },
  {
    slug: "kapkeyki-na-14-fevralya-4822",
    name: "Капкейки я люблю тебя", category: "cupcakes", price: 2800,
    box: true, summary: "600 г",
  },
  {
    slug: "tort-na-den-rozhdeniya-2490",
    name: "Торт на день рождения", category: "cakes", price: 4500,
    summary: "1,5 кг",
  },
  {
    slug: "tort-diplom-1862",
    name: "Торт диплом", category: "cakes", price: 3000,
    summary: "800 г",
  },
  {
    slug: "tort-s-ryushami-i-bantikami-1011",
    name: "Торт с рюшами и бантиками", category: "cakes", price: 4800,
    summary: "1,5 кг",
  },
  {
    slug: "tort-15-kg-na-den-rozhdeniya-7390",
    name: "Торт 1,5 кг на день рождения", category: "cakes", price: 4500,
    summary: "1,5 кг",
  },
  {
    slug: "tort-muzhchine-15-kg",
    name: "Торт мужчине 1,5 кг", category: "cakes", price: 4500,
    summary: "1,5 кг",
  },
  {
    slug: "tort-lyubimomu-cheloveku-1345",
    name: "Торт я люблю тебя", category: "cakes", price: 6000,
    summary: "2 кг", fillings: ["Сникерс","Шоколадный бисквит с вишней"],
  },
  {
    slug: "tort-15-kg-s-koronoy-i-blyostk",
    name: "Торт 1,5 кг с короной и блёстками", category: "cakes", price: 5800,
    summary: "1,5 кг", fillings: ["Сникерс с арахисом и карамелью","Ванильный бисквит с ягодной начинкой"],
  },
  {
    slug: "tort-s-koronoy-i-blestkami-2409",
    name: "Торт с короной и блестками", category: "cakes", price: 5800,
    summary: "1,5 кг",
  },
  {
    slug: "tort-3-kg-s-koronoy-i-blyostka",
    name: "Торт 3 кг с короной и блёстками", category: "cakes", price: 9500,
    summary: "3 кг", fixedFilling: "Ванильная с ягодами",
  },
  {
    slug: "tort-dlya-mamy-s-cvetami-3177",
    name: "Торт для мамы с цветами", category: "cakes", price: 9500,
    summary: "3,5 кг",
  },
  {
    slug: "pirozhnoe-kartoshka-5770",
    name: "Пирожное картошка учителю", category: "desserts", price: 1200,
    box: true, summary: "300 г",
  },
  {
    slug: "pirozhnye-na-1-sentyabrya",
    name: "Пирожные учителю", category: "desserts", price: 1400,
    box: true, summary: "320 г",
  },
  {
    slug: "klubnika-v-shokolade-s-soboy-8039",
    name: "Клубника в шоколаде с собой", category: "berries", price: 1400,
    box: true, summary: "150 г",
  },
  {
    slug: "klubnika-v-shokolade-5682",
    name: "Клубника в молочном шоколаде маме", category: "berries", price: 2500,
    box: true, summary: "350 г",
  },
  {
    slug: "klubnika-v-shokolade-assorti-5514",
    name: "Клубника в шоколаде ассорти маме", category: "berries", price: 3500,
    box: true, summary: "450 г",
  },
  {
    slug: "klubnika-v-shokolade-na-d-4491",
    name: "Клубника в шоколаде на день рождения", category: "berries", price: 3200,
    box: true, summary: "400 г",
  },
  {
    slug: "bento-tort-krasniy-barhat-7142",
    name: "Бенто-торт «красный бархат» с ягодами учителю", category: "bento", price: 2300,
    summary: "550 г", fixedFilling: "Красный бархат",
  },
  {
    slug: "shokolad-ryba",
    name: "Шоколад «рыба»", category: "desserts", price: 1000,
    summary: "100 г",
  },
  {
    slug: "merengoviy-rulet-2090",
    name: "Меренговый рулет на Новый год", category: "desserts", price: 3000,
    seasonal: true, summary: "700 г", fillings: ["Бананы","Клубника"],
  },
  {
    slug: "trayfly-shokoladnye-4405",
    name: "Трайфлы шоколадные", category: "desserts", price: 5500,
    box: true, summary: "2,2 кг",
  },
  {
    slug: "trayfly-6-shtuk-5334",
    name: "Трайфлы 6 штук", category: "desserts", price: 3300,
    box: true, summary: "6 трайфлов · 1,1 кг", fillings: ["Сливочный крем-чиз","Сникерс с арахисом и карамелью","Карамельно-банановая","Вишневая"],
  },
  {
    slug: "detskiy-tort-6734",
    name: "Детский торт", category: "cakes", price: 5800,
    summary: "1,5 кг",
  },
  {
    slug: "shokolad-ruchnoy-raboty-7839",
    name: "Шоколад с письками с ракетами", category: "desserts", price: 1000,
    summary: "90 г",
  },
].map(({ slug, section = "bakery-products", box = false, minimum = 1, ...product }) => ({
  ...product,
  id: `fw-${slug}`,
  image: `assets/catalog/${slug}.jpg`,
  sourceUrl: `https://flowwow.com/${section}/${slug}/`,
  quantity: { unit: box ? "наб." : "шт.", min: minimum, max: 30, step: 1 },
}));
