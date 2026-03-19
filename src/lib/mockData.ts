export interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  distance: string;
  urgency: "past" | "normal" | "urgent";
  priceType: "free" | "fixed" | "negotiable";
  price?: number;
  author: {
    name: string;
    avatar: string;
    rating: number;
    tasksCompleted: number;
  };
  createdAt: string;
  responses: number;
}

export const categories = [
  { id: "repair", label: "Ta'mirlash", icon: "🔧" },
  { id: "cleaning", label: "Tozalash", icon: "🧹" },
  { id: "delivery", label: "Yetkazib berish", icon: "📦" },
  { id: "teaching", label: "O'qitish", icon: "📚" },
  { id: "tech", label: "Texnologiya", icon: "💻" },
  { id: "health", label: "Sog'liq", icon: "🏥" },
  { id: "transport", label: "Transport", icon: "🚗" },
  { id: "other", label: "Boshqa", icon: "📋" },
];

export const mockRequests: HelpRequest[] = [
  {
    id: "1",
    title: "Kran ta'mirlash kerak",
    description: "Oshxonadagi kran oqyapti, ta'mirlash kerak. Asboblar bor.",
    category: "repair",
    location: "Toshkent, Chilonzor",
    distance: "1.2 km",
    urgency: "urgent",
    priceType: "negotiable",
    price: 50000,
    author: {
      name: "Aziz Karimov",
      avatar: "AK",
      rating: 4.8,
      tasksCompleted: 23,
    },
    createdAt: "10 daqiqa oldin",
    responses: 3,
  },
  {
    id: "2",
    title: "Ingliz tili bo'yicha yordam",
    description: "IELTS imtihoniga tayyorlanishda yordam kerak. Haftada 3 marta.",
    category: "teaching",
    location: "Toshkent, Yunusobod",
    distance: "3.5 km",
    urgency: "normal",
    priceType: "fixed",
    price: 200000,
    author: {
      name: "Nilufar Tosheva",
      avatar: "NT",
      rating: 4.5,
      tasksCompleted: 8,
    },
    createdAt: "1 soat oldin",
    responses: 5,
  },
  {
    id: "3",
    title: "Katta yoshli odamga yordam",
    description: "Buvimga do'kondan oziq-ovqat olib kelish kerak. Yaqin atrofda yashaydigan odam izlayapman.",
    category: "delivery",
    location: "Toshkent, Mirzo Ulug'bek",
    distance: "0.8 km",
    urgency: "normal",
    priceType: "free",
    author: {
      name: "Sardor Aliyev",
      avatar: "SA",
      rating: 4.9,
      tasksCompleted: 45,
    },
    createdAt: "30 daqiqa oldin",
    responses: 1,
  },
  {
    id: "4",
    title: "Kompyuter tuzatish",
    description: "Noutbuk juda sekin ishlayapti. Windows qayta o'rnatish yoki optimizatsiya qilish kerak.",
    category: "tech",
    location: "Toshkent, Sergeli",
    distance: "5.1 km",
    urgency: "past",
    priceType: "fixed",
    price: 100000,
    author: {
      name: "Jamshid Rahimov",
      avatar: "JR",
      rating: 4.2,
      tasksCompleted: 12,
    },
    createdAt: "2 soat oldin",
    responses: 7,
  },
  {
    id: "5",
    title: "Uyni tozalashga yordam",
    description: "Katta uy tozalash kerak. 3 xonali kvartira. Barcha vositalar bor.",
    category: "cleaning",
    location: "Toshkent, Yakkasaroy",
    distance: "2.3 km",
    urgency: "normal",
    priceType: "fixed",
    price: 150000,
    author: {
      name: "Madina Umarova",
      avatar: "MU",
      rating: 4.7,
      tasksCompleted: 31,
    },
    createdAt: "45 daqiqa oldin",
    responses: 2,
  },
];

export const mockUser = {
  name: "Firdavs Nematov",
  avatar: "FN",
  rating: 4.6,
  tasksCompleted: 15,
  tasksRequested: 8,
  bio: "Toshkentda yashayman. Har doim yordam berishga tayyorman!",
  location: "Toshkent, Chilonzor",
  joinedDate: "2024-yil yanvar",
  reviews: [
    { author: "Aziz K.", rating: 5, text: "Juda yaxshi yordam berdi, rahmat!", date: "3 kun oldin" },
    { author: "Nilufar T.", rating: 4, text: "Vaqtida keldi, ishni bajardi.", date: "1 hafta oldin" },
  ],
};
