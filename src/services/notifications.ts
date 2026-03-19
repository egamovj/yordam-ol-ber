import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc, 
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "offer" | "message" | "status_change";
  relatedId?: string; // e.g. requestId or chatId
  read: boolean;
  createdAt: Timestamp;
}

/** Subscribe to notifications for a user */
export function subscribeNotifications(
  userId: string,
  callback: (notifications: Notification[]) => void
) {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification)));
  });
}

/** Send a notification to a specific user */
export async function sendNotification(
  notification: Omit<Notification, "id" | "read" | "createdAt">
) {
  await addDoc(collection(db, "notifications"), {
    ...notification,
    read: false,
    createdAt: serverTimestamp(),
  });
}

/** Mark all user notifications as read */
export async function markAllAsRead(notifications: Notification[]) {
  const unread = notifications.filter(n => !n.read);
  for (const n of unread) {
    await updateDoc(doc(db, "notifications", n.id), { read: true });
  }
}
