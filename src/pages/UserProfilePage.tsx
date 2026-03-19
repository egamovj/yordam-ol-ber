import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Star, MapPin, Calendar, Clock, MessageSquare } from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs, orderBy, Timestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";

interface UserProfile {
  uid: string;
  displayName: string;
  avatar: string;
  rating: number;
  tasksCompleted: number;
  bio?: string;
  location?: string;
  createdAt: Timestamp;
}

interface Review {
  id: string;
  authorName: string;
  authorId: string;
  rating: number;
  comment: string;
  createdAt: Timestamp;
}

const UserProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const userDoc = await getDoc(doc(db, "users", id));
        if (userDoc.exists()) {
          setProfile({ uid: userDoc.id, ...userDoc.data() } as UserProfile);
        }

        const reviewsQuery = query(
          collection(db, "reviews"),
          where("targetUserId", "==", id),
          orderBy("createdAt", "desc")
        );
        const reviewsSnap = await getDocs(reviewsQuery);
        setReviews(reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
        <p className="mb-4">Foydalanuvchi topilmadi</p>
        <Button onClick={() => navigate(-1)}>Orqaga qaytish</Button>
      </div>
    );
  }

  const initials = (profile.displayName || "F")[0].toUpperCase();

  return (
    <div className="min-h-screen pb-20 bg-background">
      <div className="bg-primary px-4 pt-6 pb-20 rounded-b-[40px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl" />
        <div className="flex items-center gap-3 relative z-10 mb-6">
          <button onClick={() => navigate(-1)} className="text-primary-foreground p-2 -ml-2 hover:bg-white/10 rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-primary-foreground">Profil tafsilotlari</h1>
        </div>

        <div className="flex flex-col items-center relative z-10">
          <div className="w-24 h-24 rounded-full bg-primary-foreground/20 flex items-center justify-center text-4xl font-black text-primary-foreground border-4 border-white/20 shadow-2xl mb-3">
            {initials}
          </div>
          <h2 className="text-2xl font-black text-primary-foreground text-center mb-1">{profile.displayName}</h2>
          <div className="flex items-center gap-2 text-primary-foreground/90 bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm border border-white/10">
            <Star className="w-4 h-4 fill-accent text-accent" />
            <span className="font-bold">{profile.rating.toFixed(1)}</span>
            <span className="opacity-40">·</span>
            <span className="text-sm">{profile.tasksCompleted} vazifa</span>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-12 relative z-20">
        <div className="bg-card rounded-3xl p-6 shadow-xl border border-border mb-6">
          <p className="text-sm text-card-foreground leading-relaxed italic mb-4">
            {profile.bio || "Salom! Men ham jamiyatimizga foyda keltirishni yaxshi ko'raman."}
          </p>
          <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase font-bold tracking-widest">
              <MapPin className="w-4 h-4 text-primary" />
              <span>{profile.location || "Toshkent"}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase font-bold tracking-widest">
              <Calendar className="w-4 h-4 text-primary" />
              <span>{profile.createdAt ? new Date(profile.createdAt.seconds * 1000).getFullYear() : "2024"} yil</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="font-black text-foreground text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              Fikr-mulohazalar
            </h3>
            <span className="text-xs font-bold text-muted-foreground bg-secondary/50 px-2 py-1 rounded-lg">
              {reviews.length} ta
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {reviews.length === 0 ? (
              <div className="bg-secondary/20 rounded-3xl p-10 border border-dashed border-border text-center">
                <p className="text-sm text-muted-foreground">Hali hech qanday fikr qoldirilmagan.</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-card rounded-2xl p-4 border border-border shadow-sm flex gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary">
                    {review.authorName[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-bold">{review.authorName}</p>
                      <div className="flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-accent text-accent" />
                        <span className="text-xs font-bold">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{review.comment}</p>
                    <p className="text-[10px] text-muted-foreground/50 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(review.createdAt.seconds * 1000).toLocaleDateString("uz")}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfilePage;
