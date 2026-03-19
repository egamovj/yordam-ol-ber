import { useState, useEffect } from "react";
import { ArrowLeft, MapPin, Star, Clock, MessageCircle, Send, CheckCircle2, XCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  getRequestById, 
  FirestoreRequest, 
  createOffer, 
  subscribeOffers, 
  RequestOffer, 
  updateRequestStatus 
} from "@/services/requests";
import { CATEGORIES, urgencyMap, priceTypeMap } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { getOrCreateChat } from "@/services/chat";
import { ReviewModal } from "@/components/ReviewModal";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useHaptics } from "@/hooks/useHaptics";

const RequestDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { lightHaptic, successHaptic } = useHaptics();
  const [request, setRequest] = useState<FirestoreRequest | null>(null);
  const [offers, setOffers] = useState<RequestOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    if (id) {
      getRequestById(id).then((res) => {
        setRequest(res);
        setLoading(false);
      });

      const unsub = subscribeOffers(id, (data) => {
        setOffers(data);
      });
      return unsub;
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        So'rov topilmadi
      </div>
    );
  }

  const isAuthor = user?.uid === request.authorId;
  const category = CATEGORIES.find((c) => c.id === request.category);
  const urgency = urgencyMap[request.urgency];

  const timeStr = request.createdAt 
    ? new Date(request.createdAt.seconds * 1000).toLocaleDateString("uz", { day: "numeric", month: "long" })
    : "Hozir";

  const handleStartChat = async (targetUserId: string, targetName: string, targetAvatar: string) => {
    if (!user) return;
    try {
      const chatId = await getOrCreateChat(
        user.uid,
        targetUserId,
        { name: user.displayName || "Men", avatar: (user.displayName || "M")[0] },
        { name: targetName, avatar: targetAvatar },
        request.id
      );
      navigate(`/chat?id=${chatId}`);
    } catch {
      toast({ title: "Chat ochishda xatolik", variant: "destructive" });
    }
  };

  const handleHelpOffer = async () => {
    if (!user || isAuthor) return;
    try {
      await createOffer(request.id, {
        id: user.uid,
        name: user.displayName || "Foydalanuvchi",
        avatar: (user.displayName || "F")[0].toUpperCase(),
        rating: 5.0,
      });
      toast({ title: "Yordam taklifi yuborildi! ✅" });
      successHaptic();
    } catch {
      toast({ title: "Xatolik", variant: "destructive" });
    }
  };

  const handleAcceptOffer = async (offer: RequestOffer) => {
    try {
      await updateRequestStatus(request.id, "accepted", offer.helperId);
      toast({ title: "Yordam qabul qilindi! ✅" });
      successHaptic();
      handleStartChat(offer.helperId, offer.helperName, offer.helperAvatar);
    } catch {
      toast({ title: "Xatolik", variant: "destructive" });
    }
  };

  const handleMarkComplete = async () => {
    try {
      await updateRequestStatus(request.id, "completed");
      setShowReview(true);
      toast({ title: "Vazifa bajarildi! 🎉" });
    } catch {
      toast({ title: "Xatolik", variant: "destructive" });
    }
  };

  const handleReviewSubmit = async (rating: number, comment: string) => {
    if (!request.helperId) return;
    try {
      await addDoc(collection(db, "reviews"), {
        targetUserId: request.helperId,
        authorId: user!.uid,
        authorName: user!.displayName || "Muallif",
        rating,
        comment,
        requestId: request.id,
        createdAt: serverTimestamp(),
      });
      await updateRequestStatus(request.id, "reviewed");
      toast({ title: "Rahmat! Fikringiz saqlandi." });
    } catch {
      toast({ title: "Xatolik", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-primary px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-primary-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-foreground">Tafsilotlar</h1>
      </div>

      <div className="px-4 py-4">
        <div className="flex items-center gap-2 mb-3">
          <Badge className={urgency.className}>{urgency.label}</Badge>
          {category && (
            <Badge className="bg-secondary text-secondary-foreground">
              {category.icon} {category.label}
            </Badge>
          )}
          {request.status !== "new" && (
            <Badge variant="outline" className="text-accent border-accent">
              {request.status === "accepted" ? "Qabul qilingan" : request.status === "completed" ? "Bajarilgan" : "Yakunlangan"}
            </Badge>
          )}
        </div>

        <h2 className="text-xl font-extrabold text-foreground mb-2">{request.title}</h2>
        <p className="text-sm text-muted-foreground mb-4 whitespace-pre-wrap">{request.description}</p>

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {request.location}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {timeStr}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-secondary rounded-lg p-3">
            <p className="text-[10px] text-muted-foreground uppercase">{priceTypeMap[request.priceType]}</p>
            <p className="font-bold text-primary">
              {request.price ? `${request.price.toLocaleString()} so'm` : "Bepul"}
            </p>
          </div>
          <div className="bg-secondary rounded-lg p-3">
            <p className="text-[10px] text-muted-foreground uppercase">Javoblar</p>
            <p className="font-bold text-foreground">{request.responses} ta</p>
          </div>
        </div>

        {isAuthor && request.status === "accepted" && (
          <Button
            onClick={handleMarkComplete}
            className="w-full mb-6 py-6 font-bold bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg shadow-accent/20 rounded-2xl"
          >
            Vazifani yakunlash (Bajarildi)
          </Button>
        )}

        {!isAuthor && (
          <div className="bg-card rounded-lg p-4 border border-border mb-4" onClick={() => navigate(`/user/${request.authorId}`)}>
            <p className="text-xs text-muted-foreground mb-2 text-center uppercase tracking-wider font-bold">Muallif</p>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                {request.authorAvatar}
              </div>
              <div className="flex-1">
                <p className="font-bold text-card-foreground leading-none mb-1">{request.authorName}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                  <span>{request.authorRating}</span>
                  <span className="mx-1">·</span>
                  <span>{request.authorTasksCompleted} vazifa</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {isAuthor && (
          <div className="mt-6 mb-4">
            <h3 className="font-bold text-foreground mb-3 px-1">Takliflar</h3>
            {offers.length === 0 ? (
              <div className="bg-secondary/50 rounded-xl p-8 border border-dashed border-border text-center">
                <p className="text-sm text-muted-foreground">Hali hech kim yordam taklif qilmadi.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {offers.map((offer) => (
                  <div key={offer.id} className="bg-card rounded-xl p-3 border border-border shadow-sm flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                      {offer.helperAvatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm leading-none mb-1 truncate">{offer.helperName}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="w-3 h-3 fill-accent text-accent" />
                        <span>{offer.helperRating}</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><XCircle className="w-5 h-5 text-muted-foreground" /></Button>
                      <Button 
                        size="sm" 
                        disabled={request.status !== "new"}
                        onClick={() => handleAcceptOffer(offer)}
                        className="h-8 px-3 text-xs font-bold gap-1"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Qabul
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {!isAuthor && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md bg-card border-t border-border p-4 z-20 shadow-[0_-8px_30px_rgb(0,0,0,0.12)]">
          <div className="flex gap-3 max-w-lg mx-auto">
            <Button
              variant="outline"
              className="flex-1 py-5"
              onClick={() => handleStartChat(request.authorId, request.authorName, request.authorAvatar)}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Yozish
            </Button>
            <Button
              className="flex-1 py-5 font-bold"
              disabled={request.status !== "new"}
              onClick={handleHelpOffer}
            >
              <Send className="w-4 h-4 mr-2" />
              Yordam berish
            </Button>
          </div>
        </div>
      )}

      <ReviewModal
        isOpen={showReview}
        onClose={() => setShowReview(false)}
        onSubmit={handleReviewSubmit}
        helperName={offers.find(o => o.helperId === request.helperId)?.helperName || "Yordamchi"}
      />
    </div>
  );
};

export default RequestDetailPage;
