import { useState, useEffect } from "react";
import { Star, MapPin, Calendar, ChevronRight, LogOut, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { getUserRequests, FirestoreRequest } from "@/services/requests";
import { RequestCard } from "@/components/RequestCard";

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"requests" | "offers" | "settings">("requests");
  const [userRequests, setUserRequests] = useState<FirestoreRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && activeTab === "requests") {
      setLoading(true);
      getUserRequests(user.uid).then((res) => {
        setUserRequests(res);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user, activeTab]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) return null;

  const initials = (user.displayName || "F")[0].toUpperCase();

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-8 rounded-b-3xl">
        <h1 className="text-lg font-bold text-primary-foreground mb-4">Profil</h1>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-foreground/20 flex items-center justify-center text-2xl font-bold text-primary-foreground shadow-lg border-2 border-primary-foreground/10">
            {initials}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-primary-foreground leading-tight mb-1">{user.displayName || "Foydalanuvchi"}</h2>
            <div className="flex items-center gap-2 text-primary-foreground/80 text-sm">
              <Star className="w-4 h-4 fill-accent text-accent" />
              <span className="font-bold">5.0</span>
              <span className="opacity-40">·</span>
              <span>0 vazifa</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2.5 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-destructive transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-4 -mt-4">
        {/* Bio card */}
        <div className="bg-card rounded-2xl p-4 shadow-sm border border-border mb-6">
          <p className="text-sm text-card-foreground mb-3 leading-relaxed">
            Hali o'zingiz haqida ma'lumot qo'shmagansiz.
          </p>
          <div className="flex items-center gap-4 text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Toshkent
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Ro'yxatdan o'tilgan: 2024
            </span>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="flex bg-secondary/50 p-1.5 rounded-2xl mb-6 border border-border">
          {(["requests", "offers", "settings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab
                  ? "bg-card text-primary shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "requests" ? "So'rovlarim" : tab === "offers" ? "Takliflarim" : "Sozlamalar"}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {activeTab === "requests" && (
            <div className="flex flex-col gap-3">
              {loading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : userRequests.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm">Siz hali so'rov qoldirmagansiz.</p>
                  <Button variant="link" onClick={() => navigate("/create")} className="text-primary font-bold">
                    Birinchi so'rovni qo'shing
                  </Button>
                </div>
              ) : (
                userRequests.map((r) => <RequestCard key={r.id} request={r} />)
              )}
            </div>
          )}

          {activeTab === "offers" && (
            <div className="text-center py-12 text-muted-foreground bg-secondary/30 rounded-2xl border border-dashed border-border">
              <p className="text-sm px-8">Hali hech qanday yordam taklifi yubormagansiz.</p>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => navigate("/settings")}
                className="flex items-center justify-between w-full p-4 rounded-xl bg-card border border-border text-sm font-semibold text-card-foreground hover:bg-secondary/20 transition-colors"
              >
                <span>Profilni tahrirlash</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="flex items-center justify-between w-full p-4 rounded-xl bg-card border border-border text-sm font-semibold text-card-foreground hover:bg-secondary/20 transition-colors">
                <span>Bildirishnomalar</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="flex items-center justify-between w-full p-4 rounded-xl bg-card border border-border text-sm font-semibold text-card-foreground hover:bg-secondary/20 transition-colors">
                <span>Til: O'zbekcha</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
