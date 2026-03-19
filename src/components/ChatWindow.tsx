import { ArrowLeft, Send } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { FirestoreChat, subscribeMessages, sendMessage, FirestoreMessage } from "@/services/chat";
import { useAuth } from "@/contexts/AuthContext";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useHaptics } from "@/hooks/useHaptics";

interface ChatWindowProps {
  chat: FirestoreChat;
  onBack: () => void;
}

export function ChatWindow({ chat, onBack }: ChatWindowProps) {
  const { user } = useAuth();
  const { lightHaptic } = useHaptics();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<FirestoreMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = subscribeMessages(chat.id, (msgs) => {
      setMessages(msgs);
    });
    return unsub;
  }, [chat.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Reset unread count when entering chat
  useEffect(() => {
    if (user && chat.unreadCounts[user.uid] > 0) {
      updateDoc(doc(db, "chats", chat.id), {
        [`unreadCounts.${user.uid}`]: 0,
      });
    }
  }, [chat.id, user, chat.unreadCounts]);

  const handleSend = async () => {
    if (!message.trim() || !user) return;
    const text = message.trim();
    setMessage("");

    await sendMessage(chat.id, {
      text,
      senderId: user.uid,
      senderName: user.displayName || "Foydalanuvchi",
      senderAvatar: (user.displayName || "F")[0].toUpperCase(),
    });
    lightHaptic();

    // Update last message in chat doc
    const otherUserId = chat.participants.find((p) => p !== user.uid);
    await updateDoc(doc(db, "chats", chat.id), {
      lastMessage: text,
      lastMessageTime: new Date(),
      ...(otherUserId ? { [`unreadCounts.${otherUserId}`]: (chat.unreadCounts[otherUserId] || 0) + 1 } : {}),
    });
  };

  const otherUserId = chat.participants.find((p) => p !== user?.uid);
  const name = otherUserId ? chat.participantNames[otherUserId] : "Noma'lum";
  const avatar = otherUserId ? chat.participantAvatars[otherUserId] : "?";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={onBack} className="text-primary-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-9 h-9 rounded-full bg-primary-foreground/20 flex items-center justify-center text-primary-foreground text-sm font-bold">
          {avatar}
        </div>
        <div>
          <p className="font-bold text-primary-foreground leading-none">{name}</p>
          <p className="text-[10px] text-primary-foreground/60 mt-1">Online</p>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2 pb-32 scroll-smooth"
      >
        {messages.map((msg) => {
          const isMe = msg.senderId === user?.uid;
          const time = msg.time
            ? new Date(msg.time.seconds * 1000).toLocaleTimeString("uz", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "";

          return (
            <div
              key={msg.id}
              className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${
                isMe
                  ? "bg-primary text-primary-foreground self-end rounded-br-sm"
                  : "bg-secondary text-secondary-foreground self-start rounded-bl-sm"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <p
                className={`text-[10px] mt-1 ${
                  isMe ? "text-primary-foreground/60" : "text-muted-foreground"
                }`}
              >
                {time}
              </p>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md bg-card border-t border-border p-3 z-10 shadow-[0_-4px_20px_rgb(0,0,0,0.08)]">
        <div className="flex items-center gap-2 max-w-lg mx-auto">
          <input
            type="text"
            placeholder="Xabar yozing..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="flex-1 px-4 py-2.5 rounded-full bg-secondary text-sm text-secondary-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={handleSend}
            disabled={!message.trim()}
            className="p-2.5 rounded-full bg-primary text-primary-foreground disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
