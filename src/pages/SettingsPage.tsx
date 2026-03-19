import { useState } from "react";
import { ArrowLeft, User, Bell, Globe, LogOut, ChevronRight, Save, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { updateProfile } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(user?.displayName || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!user || !name.trim()) return;
    setLoading(true);
    try {
      await updateProfile(user, { displayName: name.trim() });
      await updateDoc(doc(db, "users", user.uid), { displayName: name.trim() });
      toast({ title: "Profil saqlandi! ✅" });
    } catch {
      toast({ title: "Xatolik yuz berdi", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { icon: <Bell className="w-4 h-4" />, label: "Bildirishnomalar", extra: "Yoqilgan" },
    { icon: <Globe className="w-4 h-4" />, label: "Til", extra: "O'zbekcha" },
    { icon: <ShieldCheck className="w-4 h-4" />, label: "Xavfsizlik", extra: "" },
  ];

  return (
    <div className="min-h-screen pb-20 bg-background">
      <div className="bg-primary px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-primary-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-foreground">Sozlamalar</h1>
      </div>

      <div className="px-4 py-6">
        <div className="mb-8">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 block px-1">
            Asosiy ma'lumotlar
          </label>
          <div className="bg-card rounded-2xl p-4 border border-border shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <User className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground mb-1">Display Ismi</p>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-secondary/30 border-none h-11 focus-visible:ring-1 focus-visible:ring-primary rounded-xl"
                />
              </div>
            </div>
            <Button 
              onClick={handleSave} 
              disabled={loading || name === user?.displayName}
              className="w-full h-11 rounded-xl font-bold gap-2"
            >
              <Save className="w-4 h-4" />
              Saqlash
            </Button>
          </div>
        </div>

        <div className="mb-8">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 block px-1">
            Rejim (Mavzu)
          </label>
          <div className="flex bg-secondary/50 p-1 rounded-2xl border border-border">
            {[
              { id: "light", icon: <Sun className="w-4 h-4" />, label: "Yorug'" },
              { id: "dark", icon: <Moon className="w-4 h-4" />, label: "Qorong'u" },
              { id: "system", icon: <Monitor className="w-4 h-4" />, label: "Tizim" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all ${
                  theme === t.id
                    ? "bg-card text-primary shadow-sm shadow-primary/10 ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.icon}
                <span className="text-[10px] font-black uppercase tracking-tighter">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <div className="flex flex-col gap-2">
            {menuItems.map((item, idx) => (
              <button
                key={idx}
                className="flex items-center justify-between w-full p-4 rounded-2xl bg-card border border-border text-sm font-semibold text-card-foreground hover:bg-secondary/20 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-secondary text-primary">
                    {item.icon}
                  </div>
                  <span>{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-normal">{item.extra}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="ghost"
          onClick={logout}
          className="w-full py-6 rounded-2xl text-destructive hover:bg-destructive/10 hover:text-destructive font-black border border-destructive/20"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Tizimdan chiqish
        </Button>
      </div>
    </div>
  );
};

export default SettingsPage;
