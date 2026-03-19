import { MessageCircle } from "lucide-react";
import { FirestoreChat } from "@/services/chat";
import { useAuth } from "@/contexts/AuthContext";

interface ChatListProps {
  chats: FirestoreChat[];
  onSelect: (id: string) => void;
}

export function ChatList({ chats, onSelect }: ChatListProps) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-lg font-bold text-primary-foreground">Xabarlar</h1>
      </div>

      <div className="px-4 py-2">
        {chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-3">
            <MessageCircle className="w-12 h-12 opacity-30" />
            <p className="text-sm">Hali xabarlar yo'q</p>
          </div>
        ) : (
          chats.map((chat) => {
            const otherUserId = chat.participants.find((p) => p !== user?.uid);
            const name = otherUserId ? chat.participantNames[otherUserId] : "Noma'lum";
            const avatar = otherUserId ? chat.participantAvatars[otherUserId] : "?";
            const unread = user ? (chat.unreadCounts[user.uid] || 0) : 0;
            const time = chat.lastMessageTime
              ? new Date(chat.lastMessageTime.seconds * 1000).toLocaleTimeString("uz", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <button
                key={chat.id}
                onClick={() => onSelect(chat.id)}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-secondary transition-colors"
                id={`chat-${chat.id}`}
              >
                <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm flex-shrink-0">
                  {avatar}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-foreground">{name}</p>
                    <span className="text-[10px] text-muted-foreground flex-shrink-0 ml-2">
                      {time}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{chat.lastMessage || "Yangi chat"}</p>
                </div>
                {unread > 0 && (
                  <span className="w-5 h-5 rounded-full bg-accent text-accent-foreground text-[10px] flex items-center justify-center font-bold flex-shrink-0">
                    {unread}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
