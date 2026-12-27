import {
  Plant,
  Sun,
  Palette,
  HandsClapping,
  Sparkle,
  Leaf,
  Grains,
  Recycle,
  Wind,
  Drop,
  Needle,
  FlowerLotus,
  ShieldCheck,
  Gauge,
  Package,
  CheckCircle,
  Warning,
  Siren,
  ChatCircleText,
  SpeakerHigh,
  PhoneCall,
  Broadcast,
  Thermometer,
  Lightning,
  Target,
  Handshake,
  UsersThree,
  UserCircle,
  Briefcase,
  ChartLineUp,
  ChartBar,
  Buildings,
  GlobeHemisphereWest,
  ShoppingBag,
  Gift,
  Tag,
  Truck,
  MapPin,
  EnvelopeSimple,
  LockKey,
  Megaphone,
  Laptop,
  CoatHanger,
  Heart,
  Diamond,
  House,
  Broom,
  XCircle,
  HandHeart,
  MusicNotes,
  GearSix,
  Robot,
  Headset,
  DeviceMobile,
  Scissors,
  Compass,
  TreeEvergreen,
  SealCheck,
  Waves,
  Boat,
  Wrench,
  ShoppingCart,
  CreditCard,
  Info,
  ArrowRight
} from '@phosphor-icons/react'

const ICON_MAP = {
  plant: Plant,
  sun: Sun,
  palette: Palette,
  craft: HandsClapping,
  sparkle: Sparkle,
  leaf: Leaf,
  grains: Grains,
  recycle: Recycle,
  wind: Wind,
  drop: Drop,
  needle: Needle,
  lotus: FlowerLotus,
  shield: ShieldCheck,
  gauge: Gauge,
  package: Package,
  check: CheckCircle,
  warning: Warning,
  siren: Siren,
  chat: ChatCircleText,
  speaker: SpeakerHigh,
  phone: PhoneCall,
  broadcast: Broadcast,
  thermometer: Thermometer,
  lightning: Lightning,
  target: Target,
  handshake: Handshake,
  users: UsersThree,
  user: UserCircle,
  briefcase: Briefcase,
  trend: ChartLineUp,
  chart: ChartBar,
  hotel: Buildings,
  globe: GlobeHemisphereWest,
  bag: ShoppingBag,
  gift: Gift,
  tag: Tag,
  truck: Truck,
  pin: MapPin,
  mail: EnvelopeSimple,
  lock: LockKey,
  megaphone: Megaphone,
  laptop: Laptop,
  fashion: CoatHanger,
  heart: Heart,
  diamond: Diamond,
  house: House,
  broom: Broom,
  xcircle: XCircle,
  handheart: HandHeart,
  music: MusicNotes,
  gear: GearSix,
  robot: Robot,
  headset: Headset,
  mobile: DeviceMobile,
  scissors: Scissors,
  compass: Compass,
  evergreen: TreeEvergreen,
  seal: SealCheck,
  waves: Waves,
  boat: Boat,
  wrench: Wrench,
  cart: ShoppingCart,
  card: CreditCard,
  info: Info,
  arrow: ArrowRight
}

const SIZE_TOKENS = {
  xs: 15,
  sm: 18,
  md: 22,
  lg: 26,
  xl: 30
}

/**
 * Crisp inline vector icon from Phosphor Icons with consistent stroke/weight & accessibility.
 */
export function BrandIcon({
  name,
  size = 'sm',
  weight = 'regular',
  className = '',
  color,
  label
}) {
  const Component = ICON_MAP[name] || Leaf
  const px = typeof size === 'number' ? size : SIZE_TOKENS[size] || 18

  return (
    <Component
      size={px}
      weight={weight}
      color={color}
      className={`brand-icon ${className}`.trim()}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label || undefined}
      role={label ? 'img' : undefined}
    />
  )
}

/**
 * Framed botanical/brass circular or architectural medallion for cards, steps, and feature anchors.
 * Styled per ui-ux-pro-max (nature-distilled + engraved brass border) and design-system tokens.
 */
export function IconMedallion({
  name,
  tone = 'primary',
  size = 'md',
  shape = 'circle',
  className = ''
}) {
  const iconPx = size === 'sm' ? 18 : size === 'lg' ? 28 : 22

  return (
    <span
      className={`icon-medallion icon-medallion--${tone} icon-medallion--${size} icon-medallion--${shape} ${className}`.trim()}
      aria-hidden="true"
    >
      <BrandIcon name={name} size={iconPx} weight="duotone" />
    </span>
  )
}
