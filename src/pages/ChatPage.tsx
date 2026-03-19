import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ChatList } from "@/components/ChatList";
import { ChatWindow } from "@/components/ChatWindow";
import { subscribeChats, FirestoreChat } from "@/services/chat";
import { useAuth } from "@/contexts/AuthContext";

const ChatPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [chats, setChats] = useState<FirestoreChat[]>([]);
  const [loading, setLoading] = useState(true);

  const activeChatId = searchParams.get("id");

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const unsub = subscribeChats(user.uid, (data) => {
      setChats(data);
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const activeChat = chats.find((c) => c.id === activeChatId);

  const handleSelectChat = (id: string) => {
    setSearchParams({ id });
  };

  const handleBack = () => {
    setSearchParams({});
  };

  if (loading && !activeChatId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (activeChat) {
    return <ChatWindow chat={activeChat} onBack={handleBack} />;
  }

  return <ChatList chats={chats} onSelect={handleSelectChat} />;
};

export default ChatPage;
