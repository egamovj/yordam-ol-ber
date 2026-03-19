import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserPlus } from "lucide-react";

const schema = z
  .object({
    displayName: z.string().min(2, "Ism kamida 2 ta belgi bo'lishi kerak"),
    email: z.string().email("Noto'g'ri email manzil"),
    password: z.string().min(6, "Parol kamida 6 ta belgi bo'lishi kerak"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Parollar mos kelmayapti",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

const RegisterPage = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email, password, displayName }: FormValues) => {
    try {
      await authRegister(email, password, displayName);
      navigate("/");
    } catch {
      toast({
        title: "Xatolik",
        description: "Bu email allaqachon ro'yxatdan o'tgan bo'lishi mumkin",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-primary px-6 pt-16 pb-12 rounded-b-[2.5rem] flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-foreground/20 flex items-center justify-center mb-4">
          <span className="text-3xl">🤝</span>
        </div>
        <h1 className="text-2xl font-extrabold text-primary-foreground">Yordam Ber</h1>
        <p className="text-primary-foreground/70 text-sm mt-1">Yangi hisob yaratish</p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex-1 px-6 py-8 flex flex-col gap-4 max-w-sm mx-auto w-full"
      >
        <div>
          <label className="text-sm font-semibold text-foreground mb-1 block">Ismingiz</label>
          <Input
            placeholder="Aziz Karimov"
            {...register("displayName")}
            className={errors.displayName ? "border-destructive" : ""}
          />
          {errors.displayName && (
            <p className="text-xs text-destructive mt-1">{errors.displayName.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1 block">Email</label>
          <Input
            type="email"
            placeholder="email@example.com"
            {...register("email")}
            className={errors.email ? "border-destructive" : ""}
          />
          {errors.email && (
            <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1 block">Parol</label>
          <Input
            type="password"
            placeholder="••••••"
            {...register("password")}
            className={errors.password ? "border-destructive" : ""}
          />
          {errors.password && (
            <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1 block">Parolni tasdiqlang</label>
          <Input
            type="password"
            placeholder="••••••"
            {...register("confirmPassword")}
            className={errors.confirmPassword ? "border-destructive" : ""}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-6 text-base font-bold mt-2"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          {isSubmitting ? "Yaratilmoqda..." : "Ro'yxatdan o'tish"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Hisobingiz bormi?{" "}
          <Link to="/login" className="text-primary font-semibold">
            Kirish
          </Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
