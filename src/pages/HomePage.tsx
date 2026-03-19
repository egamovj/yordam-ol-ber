import { useState, useEffect, useMemo, useCallback } from "react";
import { Bell, MapPin, Search, SlidersHorizontal, List, Map as MapIcon, Loader2, RefreshCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { subscribeRequests, FirestoreRequest } from "@/services/requests";
import { RequestCard } from "@/components/RequestCard";
import { RequestCardSkeleton } from "@/components/RequestCardSkeleton";
import { useGeolocation, calculateDistance } from "@/hooks/useGeolocation";
import { useAuth } from "@/contexts/AuthContext";
import { RequestMap } from "@/components/RequestMap";
import { subscribeNotifications } from "@/services/notifications";
import { EmptyState } from "@/components/EmptyState";

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { coords, loading: geoLoading } = useGeolocation();
  const [requests, setRequests] = useState<FirestoreRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [radiusFilter, setRadiusFilter] = useState<number | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchRequests = useCallback(() => {
    setRefreshing(true);
    const unsub = subscribeRequests((data) => {
      setRequests(data);
      setLoading(false);
      setRefreshing(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = fetchRequests();

    if (user) {
      const unsubNotif = subscribeNotifications(user.uid, (data) => {
        setUnreadCount(data.filter(n => !n.read).length);
      });
      return () => { unsub(); unsubNotif(); };
    }

    return unsub;
  }, [user, fetchRequests]);

  const processedRequests = useMemo(() => {
    let items = requests.map((r) => {
      if (coords && r.lat && r.lng) {
        const dist = calculateDistance(coords.lat, coords.lng, r.lat, r.lng);
        return { ...r, distanceValue: dist, distance: dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km` };
      }
      return { ...r, distance: "Noma'lum" };
    });

    if (radiusFilter && coords) {
      items = items.filter((r) => (r as any).distanceValue <= radiusFilter);
    }

    if (coords) {
      items.sort((a, b) => ((a as any).distanceValue || 999) - ((b as any).distanceValue || 999));
    }

    return items;
  }, [requests, coords, radiusFilter]);

  return (
    <div className="min-h-screen pb-20 bg-background text-foreground overflow-x-hidden">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-6 rounded-b-[40px] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl" />
        <div className="flex items-center justify-between mb-2 relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center text-primary-foreground font-black border border-white/10 shadow-lg">
              {user?.displayName?.[0] || "F"}
            </div>
            <div>
              <p className="text-[10px] text-primary-foreground/70 uppercase font-black tracking-widest leading-none mb-1">Xayrli kun! 👋</p>
              <p className="text-white font-black text-sm leading-none">{user?.displayName || "Foydalanuvchi"}</p>
            </div>
          </div>
          <button 
            onClick={() => navigate("/notifications")}
            className="p-3 bg-white/10 text-white rounded-full hover:bg-white/20 relative backdrop-blur-sm border border-white/10 transition-all active:scale-95"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-accent text-accent-foreground text-[10px] font-black rounded-full flex items-center justify-center -translate-y-1/4 translate-x-1/4 animate-pulse shadow-lg ring-2 ring-primary">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
        
        <div className="flex items-center gap-2 text-primary-foreground/80 mt-1 relative z-10 bg-white/5 w-fit px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/5">
          {geoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5 text-accent" />}
          <span className="text-xs font-bold truncate max-w-[200px]">Hozirgi joylashuv</span>
        </div>
      </div>

      {/* Search Bar & Toggle */}
      <div className="px-4 -mt-5 mb-6 relative z-10">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              readOnly
              placeholder="Yordam qidirish..."
              className="w-full bg-card h-12 pl-11 pr-4 rounded-2xl border border-border shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-sm cursor-pointer"
              onClick={() => navigate("/search")}
            />
          </div>
          <button 
            onClick={() => setViewMode(viewMode === "list" ? "map" : "list")}
            className="w-12 h-12 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg hover:bg-primary/90 transition-all active:scale-95"
          >
            {viewMode === "list" ? <MapIcon className="w-5 h-5" /> : <List className="w-5 h-5" />}
          </button>
          <button className="w-12 h-12 bg-card text-foreground rounded-2xl border border-border flex items-center justify-center shadow-lg hover:bg-secondary transition-all active:scale-95">
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Radius Filters */}
      <div className="px-4 mb-6 relative">
        <div className="overflow-x-auto no-scrollbar flex gap-2 pb-2">
          {[
            { label: "Yaqin", val: 1 },
            { label: "5 km", val: 5 },
            { label: "10 km", val: 10 },
            { label: "Hammasi", val: null },
          ].map((f) => (
            <button
              key={f.label}
              onClick={() => setRadiusFilter(f.val)}
              className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all border ${
                radiusFilter === f.val
                  ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20 scale-105"
                  : "bg-card text-muted-foreground border-border hover:border-primary/50"
              }`}
            >
              {f.label}
            </button>
          ))}
          <button 
            onClick={fetchRequests}
            className={`flex items-center gap-1 px-4 py-2 rounded-full text-[10px] font-black uppercase border border-border bg-card text-muted-foreground hover:bg-secondary transition-all ${refreshing ? "opacity-50" : ""}`}
          >
            <RefreshCcw className={`w-3 h-3 ${refreshing ? "animate-spin" : ""}`} />
            Yangilash
          </button>
        </div>
      </div>

      {/* Feed or Map */}
      <div className="px-4 mb-10">
        {viewMode === "list" ? (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {loading ? (
              <div className="flex flex-col gap-4">
                <RequestCardSkeleton />
                <RequestCardSkeleton />
                <RequestCardSkeleton />
              </div>
            ) : processedRequests.length === 0 ? (
              <EmptyState 
                icon="search"
                title="Hech narsa topilmadi"
                description="Radiusni kengaytirib ko'ring yoki birozdan so'ng tekshiring."
                action={
                  <button onClick={() => setRadiusFilter(null)} className="text-primary font-black text-xs uppercase underline">
                    Filtrlarni tozalash
                  </button>
                }
              />
            ) : (
              processedRequests.map((req) => <RequestCard key={req.id} request={req} />)
            )}
          </div>
        ) : (
          <div className="animate-in zoom-in-95 duration-500 shadow-2xl rounded-3xl overflow-hidden border border-border">
            <RequestMap requests={processedRequests} userCoords={coords} />
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
