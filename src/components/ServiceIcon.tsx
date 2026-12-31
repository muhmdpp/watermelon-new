import { StrategyIcon, IdentityIcon, PrintIcon, WebIcon, GrowthIcon, SystemIcon } from './home/BrandIcons'
import type { Service } from '../data/servicesData'

const ICONS = { strategy: StrategyIcon, identity: IdentityIcon, print: PrintIcon, web: WebIcon, growth: GrowthIcon, system: SystemIcon }

export default function ServiceIcon({ icon, color = '#0D0D0D' }: { icon: Service['icon']; color?: string }) {
  const Icon = ICONS[icon]
  return <Icon color={color} />
}
