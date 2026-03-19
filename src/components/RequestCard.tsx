import { MapPin, Star, MessageCircle } from "lucide-react";
import { FirestoreRequest } from "@/services/requests";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { urgencyMap, priceTypeMap } from "@/lib/constants";

export function RequestCard({ request }: { request: FirestoreRequest }) {
  const navigate = useNavigate();
  const urgency = urgencyMap[request.urgency];

  // Format creation time
  const timeStr = request.createdAt 
    ? new Date(request.createdAt.seconds * 1000).toLocaleTimeString("uz", { hour: "2-digit", minute: "2-digit" })
    : "Hozir";

  return (
    <div
      onClick={() => navigate(`/request/${request.id}`)}
      className="bg-card rounded-lg p-4 shadow-sm border border-border cursor-pointer hover:shadow-md transition-shadow animate-slide-up"
    >
      <div className="flex items-start justify-between mb-3 gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={urgency.className + " text-[10px] px-2 py-0 font-black uppercase tracking-tighter"}>
              {urgency.label}
            </Badge>
            <span className="text-[10px] text-muted-foreground font-bold">{timeStr}</span>
          </div>
          <h3 className="font-extrabold text-base text-card-foreground leading-tight">{request.title}</h3>
        </div>
        {request.imageUrl && (
          <div className="w-16 h-16 rounded-xl overflow-hidden shadow-sm flex-shrink-0 border border-border/50">
            <img src={request.imageUrl} alt={request.title} className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground mb-4 line-clamp-2 leading-relaxed">{request.description}</p>

      <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-bold mb-4 bg-secondary/30 w-fit px-2 py-1 rounded-lg">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3 text-primary" />
          {request.distance || "Yaqinda"}
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle className="w-3 h-3 text-primary" />
          {request.responses} javob
        </span>
      </div>

      <div className="flex items-center justify-between border-t border-border/50 pt-3">
        <div 
          className="flex items-center gap-2 group"
          onClick={(e) => { e.stopPropagation(); navigate(`/user/${request.authorId}`); }}
        >
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-black border border-primary/10 group-hover:scale-110 transition-transform">
            {request.authorAvatar}
          </div>
          <div>
            <p className="text-[10px] font-black text-card-foreground leading-none group-hover:text-primary transition-colors">{request.authorName}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="w-2.5 h-2.5 fill-accent text-accent" />
              <span className="text-[10px] font-bold text-muted-foreground">{request.authorRating}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest leading-none mb-1">{priceTypeMap[request.priceType]}</p>
          {request.price && (
            <p className="text-sm font-black text-primary leading-none">
              {request.price.toLocaleString()} so'm
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
