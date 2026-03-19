import { useState, useEffect } from "react";
import { ArrowLeft, Bell, BellOff, MessageSquare, HandHeart, Info, Check, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeNotifications, Notification, markAllAsRead } from "@/services/notifications";
import { Button } from "@/components/ui/button";

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const unsub = subscribeNotifications(user.uid, (data) => {
        setNotifications(data);
        setLoading(false);
      });
      return unsub;
    }
  }, [user]);

  const handleRead = async () => {
    if (notifications.length > 0) {
      await markAllAsRead(notifications);
    }
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "offer": return <HandHeart className="w-5 h-5 text-accent" />;
      case "message": return <MessageSquare className="w-5 h-5 text-primary" />;
      default: return <Info className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-background">
      <div className="bg-primary px-4 pt-6 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-primary-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-primary-foreground">Bildirishnomalar</h1>
        </div>
        <button onClick={handleRead} className="text-xs font-bold text-primary-foreground/80 hover:text-white flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
          <Check className="w-3.5 h-3.5" />
          Hammasini o'qish
        </button>
      </div>

      <div className="px-4 py-6">
        {loading ? (
          <div className="flex flex-col gap-3">
             {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-secondary/30 rounded-2xl animate-pulse" />
             ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground bg-secondary/10 rounded-[40px] border border-dashed border-border/50 px-8 animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
               <BellOff className="w-10 h-10 opacity-30" />
            </div>
            <h3 className="text-lg font-black text-foreground mb-2">Hozircha xabarlar yo'q</h3>
            <p className="text-sm leading-relaxed px-4">Yangi bildirishnomalar kelganda mana shu joyda ko'rinadi. Xotin-qizlaringizdan xat kuting!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`bg-card p-4 rounded-2xl border transition-all active:scale-[0.98] cursor-pointer flex gap-4 ${
                  notif.read ? "border-border shadow-sm" : "border-primary shadow-lg shadow-primary/5 ring-1 ring-primary/20"
                }`}
                onClick={() => notif.relatedId && navigate(`/request/${notif.relatedId}`)}
              >
                <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center ${
                  notif.read ? "bg-secondary text-muted-foreground" : "bg-primary/10 text-primary"
                }`}>
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className={`text-sm font-bold truncate ${notif.read ? "text-foreground" : "text-primary"}`}>
                      {notif.title}
                    </p>
                    <span className="text-[10px] font-bold text-muted-foreground/60 whitespace-nowrap ml-2">
                       {notif.createdAt ? new Date(notif.createdAt.seconds * 1000).toLocaleTimeString("uz", { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {notif.message}
                  </p>
                </div>
                {!notif.read && (
                   <div className="w-2.5 h-2.5 bg-primary rounded-full mt-1.5 flex-shrink-0 shadow-lg shadow-primary/50" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
