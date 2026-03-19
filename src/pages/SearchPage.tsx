import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Search, SlidersHorizontal, MapPin, Star, MessageCircle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { subscribeRequests, FirestoreRequest } from "@/services/requests";
import { RequestCard } from "@/components/RequestCard";
import { RequestCardSkeleton } from "@/components/RequestCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Input } from "@/components/ui/input";

const SearchPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [requests, setRequests] = useState<FirestoreRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeRequests((data) => {
      setRequests(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const filteredRequests = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return requests.filter(r => 
      r.title.toLowerCase().includes(q) || 
      r.description.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  }, [requests, query]);

  return (
    <div className="min-h-screen pb-20 bg-background overflow-x-hidden">
      <div className="bg-primary px-4 pt-6 pb-6 sticky top-0 z-20 shadow-lg rounded-b-[30px]">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="text-white hover:opacity-80 transition-opacity">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-white">Qidiruv</h1>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            autoFocus
            type="text"
            placeholder="Nima yordam kerak?.."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white h-12 pl-11 pr-4 rounded-2xl border-none shadow-xl focus-visible:ring-1 focus-visible:ring-primary/30 font-semibold text-sm"
          />
        </div>
      </div>

      <div className="px-4 py-6">
        {loading ? (
          <div className="flex flex-col gap-4">
            <RequestCardSkeleton />
            <RequestCardSkeleton />
          </div>
        ) : query.trim() === "" ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-40 grayscale">
             <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
                <Search className="w-10 h-10" />
             </div>
             <p className="text-sm font-bold">Kalit so'zlarni kiriting...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <EmptyState 
            icon="search"
            title="Natija chiqmadi"
            description={`"${query}" bo'yicha hech qanday so'rov topilmadi. Boshqa so'z bilan urinib ko'ring.`}
          />
        ) : (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 px-1">
               {filteredRequests.length} Ta Natija Topildi
            </p>
            {filteredRequests.map((req) => (
              <RequestCard key={req.id} request={req} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
