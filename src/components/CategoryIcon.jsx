import {
  BedDouble,
  Briefcase,
  Coffee,
  Cpu,
  GraduationCap,
  Hammer,
  HeartPulse,
  Scissors,
  ShoppingBag,
  Sprout,
  Store,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react'
import { categoryById } from '../data/categories'

const ICONS = {
  utensils: UtensilsCrossed,
  coffee: Coffee,
  scissors: Scissors,
  hammer: Hammer,
  wrench: Wrench,
  bag: ShoppingBag,
  briefcase: Briefcase,
  pulse: HeartPulse,
  bed: BedDouble,
  cap: GraduationCap,
  cpu: Cpu,
  sprout: Sprout,
}

export default function CategoryIcon({ id, className = 'h-4 w-4' }) {
  const cat = categoryById(id)
  const Icon = ICONS[cat?.icon] || Store
  return <Icon className={className} aria-hidden="true" />
}
