import type { SeedClub } from './seed.types';

type Zone = SeedClub['zones'][number];
type Tier = 'budget' | 'mid' | 'premium';

function createRandom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)];
  const chance = (p: number) => next() < p;
  const sample = <T>(items: readonly T[], count: number): T[] => {
    const copy = [...items];
    const result: T[] = [];
    while (result.length < count && copy.length > 0) {
      result.push(copy.splice(Math.floor(next() * copy.length), 1)[0]);
    }
    return result;
  };
  return { next, int, pick, chance, sample };
}

const NAME_FIRST = [
  'Cyber', 'Neon', 'Pixel', 'Frag', 'Headshot', 'Clutch', 'Ultra', 'Nova', 'Vortex', 'Titan',
  'Raid', 'Byte', 'Arcade', 'Phantom', 'Storm', 'Alpha', 'Legion', 'Matrix', 'Turbo', 'Orbit',
  'Hyper', 'Spawn', 'Glitch', 'Combo', 'Nexus', 'Rush', 'Pulse', 'Zenith', 'Quantum', 'Blitz',
];
const NAME_SECOND = ['Arena', 'Hub', 'Club', 'Zone', 'Lab', 'Base', 'Station', 'Point', 'Space', 'Room', 'Lounge', 'Den'];
const LOCAL_NAMES = ['Batyr Gaming', 'Qazaq Esports', 'Dala Cyber', 'Tulpar Arena', 'Nomad Gaming', 'Altyn Club', 'Saryarka Cyber', 'Esil Gaming'];

const STREETS = [
  'пр. Мангилик Ел', 'пр. Кабанбай батыра', 'пр. Республики', 'ул. Достык', 'ул. Сауран', 'пр. Сарыарка',
  'ул. Кенесары', 'ул. Бейбитшилик', 'пр. Абая', 'ул. Сыганак', 'пр. Туран', 'ул. Кунаева', 'ул. Пушкина',
  'пр. Богенбай батыра', 'ул. Иманова', 'ул. Жубанова', 'пр. Улы Дала', 'ул. Акмешит', 'ул. Керей Жанибек хандар',
  'пр. Тауелсиздик', 'ул. Байтурсынова', 'ул. Бокейхана', 'ул. Ауэзова', 'ул. Сейфуллина', 'пр. Женис',
  'ул. Московская', 'ул. Петрова', 'ул. Шарля де Голля', 'пр. Шакарима', 'ул. Мухамедханова',
];

const DESCRIPTIONS = [
  'Уютный клуб с быстрым интернетом и удобными креслами.',
  'Клуб для серьёзной игры: топовые мониторы и низкий пинг.',
  'Бюджетный клуб рядом с университетами, скидки для студентов.',
  'Большой зал для турниров и командных тренировок.',
  'Новый клуб с современным железом и стильным интерьером.',
  'Клуб у метро-остановки, удобно заскочить после учёбы.',
  'Тихий клуб с отдельными комнатами для компаний.',
  'Клуб с баром и зоной отдыха между катками.',
];

const EQUIPMENT = ['PlayStation 5', 'Xbox Series X', 'Nintendo Switch', 'Бар', 'Кофемашина', 'Снеки', 'Парковка', 'Кондиционер', 'Зона отдыха', 'Трансляции турниров', 'VR-шлемы', 'Wi-Fi'];

const PC: Record<Tier, { cpu: string[]; gpu: string[]; ram: number[]; monitor: [string, number][] }> = {
  budget: {
    cpu: ['Intel Core i3-12100F', 'AMD Ryzen 5 5500', 'Intel Core i5-12400F'],
    gpu: ['GTX 1660 Super', 'RTX 3050', 'RX 6600'],
    ram: [16],
    monitor: [['LG 24GN60R', 144], ['AOC 24G2', 144], ['Samsung Odyssey G3', 144]],
  },
  mid: {
    cpu: ['Intel Core i5-13400F', 'AMD Ryzen 5 7600', 'Intel Core i5-14400F'],
    gpu: ['RTX 4060', 'RTX 4060 Ti', 'RX 7700 XT', 'RTX 3070'],
    ram: [16, 32],
    monitor: [['AOC 24G2', 165], ['MSI G2412', 170], ['ASUS TUF VG249Q1A', 165]],
  },
  premium: {
    cpu: ['AMD Ryzen 7 7800X3D', 'Intel Core i7-14700KF', 'AMD Ryzen 7 9800X3D'],
    gpu: ['RTX 4070 Super', 'RTX 4070 Ti Super', 'RTX 4080 Super', 'RTX 5070 Ti'],
    ram: [32],
    monitor: [['Zowie XL2546K', 240], ['Alienware AW2523HF', 360], ['ASUS ROG Strix XG259QN', 380]],
  },
};

const VIP_PC = {
  cpu: ['Intel Core i9-14900K', 'AMD Ryzen 9 7950X3D', 'AMD Ryzen 7 9800X3D'],
  gpu: ['RTX 4090', 'RTX 4080 Super', 'RTX 5080'],
  monitor: [['ASUS ROG Swift PG27AQDM', 240], ['Zowie XL2566K', 360], ['Alienware AW2725DF', 360]] as [string, number][],
};

const PERIPHERALS: Record<Tier, string[]> = {
  budget: ['Defender', 'Redragon Kumara', 'Logitech G102', 'Hoco'],
  mid: ['Logitech G102', 'HyperX Alloy Origins', 'HyperX Cloud II', 'Razer DeathAdder Essential'],
  premium: ['Logitech G Pro X Superlight 2', 'Wooting 60HE', 'HyperX Cloud III', 'Razer Viper V3 Pro'],
};

const BASE_PRICE: Record<Tier, [number, number]> = { budget: [400, 600], mid: [600, 900], premium: [900, 1400] };

function roundPrice(value: number) {
  return Math.round(value / 50) * 50;
}

function slug(name: string) {
  const map: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', ы: 'y', э: 'e', ю: 'yu', я: 'ya' };
  return name
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function generateClubs(count: number, seed = 2026): SeedClub[] {
  const r = createRandom(seed);
  const usedNames = new Set<string>(['Respawn Arena', 'Pixel Hub', 'NoScope Club', 'Ctrl+Play']);
  const usedIds = new Set<string>();
  const clubs: SeedClub[] = [];
  const localPool = [...LOCAL_NAMES];

  while (clubs.length < count) {
    const name = localPool.length > 0 && r.chance(0.2) ? localPool.splice(r.int(0, localPool.length - 1), 1)[0] : `${r.pick(NAME_FIRST)} ${r.pick(NAME_SECOND)}`;
    if (usedNames.has(name)) continue;
    usedNames.add(name);

    let id = slug(name);
    while (usedIds.has(id)) id = `${id}-${r.int(2, 9)}`;
    usedIds.add(id);

    const tier: Tier = r.pick(['budget', 'budget', 'mid', 'mid', 'mid', 'premium', 'premium']);
    const is24h = r.chance(0.45);
    const workingHours = is24h
      ? { open: '00:00', close: '23:59', is24h: true }
      : { open: r.pick(['09:00', '10:00', '11:00', '12:00']), close: r.pick(['02:00', '03:00', '04:00', '23:00', '00:00']), is24h: false };

    const [minPrice, maxPrice] = BASE_PRICE[tier];
    const hourly = roundPrice(r.int(minPrice, maxPrice));
    const nightStart = is24h ? r.pick(['22:00', '23:00']) : null;

    const tariffsFor = (zoneId: string, price: number, withPackage: boolean, withNight: boolean, suffix = '') => {
      const list: Zone['tariffs'] = [{ id: `${zoneId}-1h`, name: `1 час${suffix}`, kind: 'hourly', hours: 1, price, timeFrom: null, timeTo: null }];
      if (withPackage) {
        const hours = r.pick([3, 5]);
        list.push({ id: `${zoneId}-p${hours}`, name: `Пакет ${hours} ${hours === 3 ? 'часа' : 'часов'}${suffix}`, kind: 'package', hours, price: roundPrice(price * hours * 0.85), timeFrom: null, timeTo: null });
      }
      if (withNight && nightStart) {
        const hours = nightStart === '22:00' ? 9 : 8;
        list.push({ id: `${zoneId}-night`, name: `Ночь${suffix}`, kind: 'night', hours, price: roundPrice(price * hours * 0.55), timeFrom: nightStart, timeTo: '07:00' });
      }
      return list;
    };

    const zones: Zone[] = [];
    const pc = PC[tier];
    const [monitor, hz] = r.pick(pc.monitor);
    const standardSeats = r.int(3, 6) * 6;
    zones.push({
      id: `${id}-standard`,
      name: r.pick(['Общий зал', 'Стандарт', 'Основной зал']),
      type: 'standard',
      seatsTotal: standardSeats,
      seatsFree: r.int(0, standardSeats),
      pcSpec: { cpu: r.pick(pc.cpu), gpu: r.pick(pc.gpu), ramGb: r.pick(pc.ram), monitor, refreshRateHz: hz },
      peripherals: r.sample(PERIPHERALS[tier], 3),
      tariffs: tariffsFor(`${id}-standard`, hourly, true, true),
    });

    if (tier !== 'budget' ? r.chance(0.75) : r.chance(0.3)) {
      const [vipMonitor, vipHz] = r.pick(VIP_PC.monitor);
      const vipSeats = r.int(1, 3) * 5;
      zones.push({
        id: `${id}-vip`,
        name: r.pick(['VIP', 'VIP Lounge', 'Premium']),
        type: 'vip',
        seatsTotal: vipSeats,
        seatsFree: r.int(0, vipSeats),
        pcSpec: { cpu: r.pick(VIP_PC.cpu), gpu: r.pick(VIP_PC.gpu), ramGb: r.pick([32, 64]), monitor: vipMonitor, refreshRateHz: vipHz },
        peripherals: r.sample(PERIPHERALS.premium, 3),
        tariffs: tariffsFor(`${id}-vip`, roundPrice(hourly * 1.8), true, true),
      });
    }

    if (tier !== 'budget' && r.chance(0.35)) {
      zones.push({
        id: `${id}-bootcamp`,
        name: 'Буткемп на 5',
        type: 'bootcamp',
        seatsTotal: 5,
        seatsFree: r.chance(0.7) ? 5 : 0,
        pcSpec: { cpu: r.pick(PC.premium.cpu), gpu: r.pick(PC.premium.gpu), ramGb: 32, monitor: 'ASUS ROG Strix XG259QN', refreshRateHz: 380 },
        peripherals: r.sample(PERIPHERALS.premium, 3),
        tariffs: tariffsFor(`${id}-bootcamp`, roundPrice(hourly * 1.4 * 5), false, true, ' (комната)'),
      });
    }

    if (r.chance(0.35)) {
      const consoleSeats = r.int(2, 4);
      const consoleName = r.pick(['PlayStation 5', 'Xbox Series X']);
      zones.push({
        id: `${id}-console`,
        name: 'Консоли',
        type: 'console',
        seatsTotal: consoleSeats,
        seatsFree: r.int(0, consoleSeats),
        pcSpec: null,
        peripherals: [consoleName, `Телевизор ${r.pick(['55', '65', '75'])}"`, '2 геймпада'],
        tariffs: tariffsFor(`${id}-console`, roundPrice(hourly * 1.6), true, false),
      });
    }

    const equipment = r.sample(EQUIPMENT, r.int(2, 5));
    if (zones.some((zone) => zone.type === 'console')) {
      const consoles = zones.find((zone) => zone.type === 'console')!.peripherals[0];
      if (!equipment.includes(consoles)) equipment.unshift(consoles);
    }

    clubs.push({
      id,
      name,
      city: 'Астана',
      address: `${r.pick(STREETS)}, ${r.int(1, 120)}`,
      coords: {
        lat: Number((51.085 + r.next() * 0.11).toFixed(4)),
        lng: Number((71.36 + r.next() * 0.16).toFixed(4)),
      },
      phone: `+7 7${r.int(0, 9)}${r.int(0, 9)} ${r.int(100, 999)} ${r.int(10, 99)} ${r.int(10, 99)}`,
      workingHours,
      photos: [],
      rating: Number((3.7 + r.next() * 1.25).toFixed(1)),
      reviewsCount: r.int(8, 420),
      description: r.pick(DESCRIPTIONS),
      equipment,
      zones,
    });
  }

  return clubs;
}
