import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface FirestoreMessage {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  time: Timestamp | null;
}

export interface FirestoreChat {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  participantAvatars: Record<string, string>;
  lastMessage: string;
  lastMessageTime: Timestamp | null;
  unreadCounts: Record<string, number>;
  requestId?: string;
}

/** Get or create a chat room between two users */
export async function getOrCreateChat(
  userId: string,
  otherUserId: string,
  userInfo: { name: string; avatar: string },
  otherInfo: { name: string; avatar: string },
  requestId?: string
): Promise<string> {
  const q = query(
    collection(db, "chats"),
    where("participants", "array-contains", userId)
  );
  const snap = await getDocs(q);
  const existing = snap.docs.find((d) => {
    const participants: string[] = d.data().participants;
    return participants.includes(otherUserId);
  });
  if (existing) return existing.id;

  const ref = await addDoc(collection(db, "chats"), {
    participants: [userId, otherUserId],
    participantNames: { [userId]: userInfo.name, [otherUserId]: otherInfo.name },
    participantAvatars: { [userId]: userInfo.avatar, [otherUserId]: otherInfo.avatar },
    lastMessage: "",
    lastMessageTime: serverTimestamp(),
    unreadCounts: { [userId]: 0, [otherUserId]: 0 },
    requestId: requestId ?? null,
  });
  return ref.id;
}

/** Subscribe to a user's chat rooms */
export function subscribeChats(userId: string, cb: (chats: FirestoreChat[]) => void) {
  const q = query(
    collection(db, "chats"),
    where("participants", "array-contains", userId),
    orderBy("lastMessageTime", "desc")
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreChat)));
  });
}

/** Subscribe to messages in a chat room */
export function subscribeMessages(chatId: string, cb: (msgs: FirestoreMessage[]) => void) {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("time", "asc")
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreMessage)));
  });
}

/** Send a message to a chat room */
export async function sendMessage(
  chatId: string,
  message: Omit<FirestoreMessage, "id" | "time">
) {
  await addDoc(collection(db, "chats", chatId, "messages"), {
    ...message,
    time: serverTimestamp(),
  });
}
