import { useState, useEffect } from "react";
import { ArrowLeft, Camera, Loader2, X, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { createRequest } from "@/services/requests";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useHaptics } from "@/hooks/useHaptics";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";

const schema = z
  .object({
    title: z.string().min(5, "Sarlavha kamida 5 ta belgi bo'lishi kerak"),
    description: z.string().min(10, "Tavsif kamida 10 ta belgi bo'lishi kerak"),
    category: z.string().min(1, "Kategoriya tanlang"),
    urgency: z.enum(["past", "normal", "urgent"]),
    priceType: z.enum(["free", "fixed", "negotiable"]),
    price: z.number().optional().nullable(),
    location: z.string().min(1, "Manzilni kiriting"),
  })
  .refine(
    (data) => {
      if (data.priceType === "fixed" && !data.price) return false;
      return true;
    },
    { message: "Narxni kiriting", path: ["price"] }
  );

type FormData = z.infer<typeof schema>;

const CreateRequestPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { successHaptic } = useHaptics();
  const { coords, loading: geoLoading } = useGeolocation();
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      urgency: "normal",
      priceType: "free",
      location: "Toshkent",
    },
  });

  const priceType = watch("priceType");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "Rasm juda katta", description: "Maksimal hajmi: 2MB", variant: "destructive" });
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    setLoading(true);

    try {
      let imageUrl = "";
      if (image) {
        const imageRef = ref(storage, `requests/${Date.now()}-${image.name}`);
        const snapshot = await uploadBytes(imageRef, image);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      await createRequest({
        title: data.title,
        description: data.description,
        category: data.category,
        urgency: data.urgency,
        priceType: data.priceType,
        price: data.price || undefined,
        location: data.location,
        imageUrl,
        lat: coords?.lat,
        lng: coords?.lng,
        authorId: user.uid,
        authorName: user.displayName || "Foydalanuvchi",
        authorAvatar: (user.displayName || "F")[0].toUpperCase(),
        authorRating: 5.0,
        authorTasksCompleted: 0,
      });

      toast({ title: "So'rov muvaffaqiyatli qo'shildi! ✅" });
      successHaptic();
      navigate("/");
    } catch (error) {
      toast({ title: "Xatolik yuz berdi", description: "Qayta urinib ko'ring", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-10 bg-background text-foreground">
      <div className="bg-primary px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-secondary hover:opacity-80 transition-opacity">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-white">Yangi so'rov</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="px-4 py-6 flex flex-col gap-6 pb-24">
        <div className="relative">
          <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block px-1">
            Muammoning rasmi
          </label>
          {imagePreview ? (
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden group shadow-lg">
              <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
              <button
                type="button"
                onClick={() => { setImage(null); setImagePreview(null); }}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full aspect-video rounded-2xl border-2 border-dashed border-border/60 bg-secondary/20 hover:bg-secondary/40 transition-colors cursor-pointer group">
              <div className="flex flex-col items-center">
                <div className="p-3 bg-primary/10 rounded-full mb-2 group-hover:scale-110 transition-transform">
                  <Camera className="w-6 h-6 text-primary" />
                </div>
                <p className="text-xs font-bold">Rasm qo'shish</p>
                <p className="text-[10px] text-muted-foreground mt-1">Maksimal 2MB (ixtiyoriy)</p>
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </label>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block px-1">Sarlavha</label>
            <Input
              {...register("title")}
              placeholder="Masalan: Uyimizni tozalashga yordam kerak"
              className="rounded-xl border-none bg-secondary/40 h-12 focus-visible:ring-1 focus-visible:ring-primary font-medium"
            />
            {errors.title && <p className="text-xs text-destructive mt-1 px-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block px-1">Tavsif</label>
            <Textarea
              {...register("description")}
              placeholder="Vazifa haqida batafsil ma'lumot qoldiring..."
              className="rounded-xl border-none bg-secondary/40 min-h-[120px] focus-visible:ring-1 focus-visible:ring-primary font-medium"
            />
            {errors.description && <p className="text-xs text-destructive mt-1 px-1">{errors.description.message}</p>}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase mb-3 block px-1">Kategoriya</label>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setValue("category", cat.id)}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                  watch("category") === cat.id
                    ? "bg-primary/10 border-primary text-primary shadow-sm"
                    : "bg-card border-border text-muted-foreground hover:bg-secondary/30"
                }`}
              >
                <span className="text-xl">{cat.icon}</span>
                <span className="text-[11px] font-bold">{cat.label}</span>
              </button>
            ))}
          </div>
          {errors.category && <p className="text-xs text-destructive mt-1 px-1">{errors.category.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block px-1">Shoshilinchlik</label>
            <div className="flex bg-secondary/40 p-1 rounded-xl gap-1">
              {["past", "normal", "urgent"].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setValue("urgency", u as any)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all capitalize ${
                    watch("urgency") === u ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {u === "past" ? "Kichik" : u === "urgent" ? "Tezkor" : "O'rtacha"}
                </button>
              ))}
            </div>
          </div>

          <div>
             <label className="text-xs font-bold text-muted-foreground uppercase mb-2 px-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Manzil
             </label>
             <Input
                {...register("location")}
                className="rounded-xl border-none bg-secondary/40 h-12 focus-visible:ring-1 focus-visible:ring-primary font-medium"
             />
          </div>
        </div>

        <div className="bg-card rounded-2xl p-5 border border-border shadow-md">
          <label className="text-xs font-bold text-muted-foreground uppercase mb-4 block">To'lov shakli</label>
          <div className="flex bg-secondary/40 p-1.5 rounded-xl gap-1 mb-4">
            {["free", "fixed", "negotiable"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setValue("priceType", t as any)}
                className={`flex-1 py-2.5 text-xs font-black rounded-lg transition-all ${
                  priceType === t ? "bg-card text-primary shadow-md" : "text-muted-foreground"
                }`}
              >
                {t === "free" ? "Bepul" : t === "fixed" ? "Narx" : "Kelishuv"}
              </button>
            ))}
          </div>

          {priceType === "fixed" && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="text-[10px] font-bold text-muted-foreground uppercase mb-1.5 block px-1">Narx (so'm)</label>
              <Input
                type="number"
                {...register("price", { valueAsNumber: true })}
                className="rounded-xl bg-secondary/20 h-14 text-lg font-black text-primary border-none focus-visible:ring-1 focus-visible:ring-primary text-center"
              />
              {errors.price && <p className="text-xs text-destructive mt-1 px-1">{errors.price.message}</p>}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full py-8 text-lg font-black rounded-2xl bg-primary hover:bg-primary/90 transition-all shadow-xl shadow-primary/25 mt-4"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "E'lon qilish"}
        </Button>
      </form>
    </div>
  );
};

export default CreateRequestPage;
