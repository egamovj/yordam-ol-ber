export const urgencyMap = {
  urgent: {
    label: "Shoshilinch",
    className: "bg-destructive text-destructive-foreground",
  },
  normal: {
    label: "Oddiy",
    className: "bg-primary text-primary-foreground",
  },
  past: {
    label: "Eski",
    className: "bg-muted text-muted-foreground",
  },
} as const;

export const priceTypeMap = {
  free: "Bepul ❤️",
  fixed: "Belgilangan narx",
  negotiable: "Kelishiladi",
} as const;

export const CATEGORIES = [
  { id: "repair", label: "Ta'mirlash", icon: "🔧" },
  { id: "cleaning", label: "Tozalash", icon: "🧹" },
  { id: "delivery", label: "Yetkazib berish", icon: "📦" },
  { id: "teaching", label: "O'qitish", icon: "📚" },
  { id: "tech", label: "Texnologiya", icon: "💻" },
  { id: "health", label: "Sog'liq", icon: "🏥" },
  { id: "transport", label: "Transport", icon: "🚗" },
  { id: "other", label: "Boshqa", icon: "📋" },
] as const;
