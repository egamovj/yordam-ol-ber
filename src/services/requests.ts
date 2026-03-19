import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  where,
  doc,
  updateDoc,
  getDoc,
  getDocs,
  Timestamp,
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { sendNotification } from "./notifications";

export interface FirestoreRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  lat?: number;
  lng?: number;
  distance?: string;
  urgency: "past" | "normal" | "urgent";
  priceType: "free" | "fixed" | "negotiable";
  price?: number;
  imageUrl?: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRating: number;
  authorTasksCompleted: number;
  status: "new" | "accepted" | "completed" | "reviewed";
  helperId?: string;
  responses: number;
  createdAt: Timestamp | null;
}

/** Subscribe to all requests in real-time, ordered by newest first */
export function subscribeRequests(
  cb: (requests: FirestoreRequest[]) => void,
  categoryFilter?: string | null
) {
  let q = query(
    collection(db, "requests"),
    orderBy("createdAt", "desc")
  );
  if (categoryFilter) {
    q = query(
      collection(db, "requests"),
      where("category", "==", categoryFilter),
      orderBy("createdAt", "desc")
    );
  }
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreRequest));
    cb(items);
  });
}

/** Create a new help request */
export async function createRequest(
  data: Omit<FirestoreRequest, "id" | "createdAt" | "responses" | "status">
) {
  await addDoc(collection(db, "requests"), {
    ...data,
    status: "new",
    responses: 0,
    createdAt: serverTimestamp(),
  });
}

/** Get requests by a specific user */
export async function getUserRequests(userId: string): Promise<FirestoreRequest[]> {
  const q = query(
    collection(db, "requests"),
    where("authorId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreRequest));
}

/** Update request status */
export async function updateRequestStatus(
  requestId: string,
  status: FirestoreRequest["status"],
  helperId?: string
) {
  const ref = doc(db, "requests", requestId);
  await updateDoc(ref, { status, ...(helperId ? { helperId } : {}) });
}

/** Get a single request by ID */
export async function getRequestById(requestId: string): Promise<FirestoreRequest | null> {
  const ref = doc(db, "requests", requestId);
  const snap = await getDoc(ref);
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as FirestoreRequest) : null;
}

export interface RequestOffer {
  id: string;
  requestId: string;
  helperId: string;
  helperName: string;
  helperAvatar: string;
  helperRating: number;
  message: string;
  status: "pending" | "accepted" | "declined";
  createdAt: any;
}

/** Create an offer for a request */
export async function createOffer(
  requestId: string,
  helper: { id: string; name: string; avatar: string; rating: number },
  message: string = ""
) {
  const offerData: Omit<RequestOffer, "id"> = {
    requestId,
    helperId: helper.id,
    helperName: helper.name,
    helperAvatar: helper.avatar,
    helperRating: helper.rating,
    message,
    status: "pending",
    createdAt: serverTimestamp(),
  };

  const ref = collection(db, "requests", requestId, "offers");
  const docRef = await addDoc(ref, offerData);
  
  // Increment response count on request
  const requestRef = doc(db, "requests", requestId);
  await updateDoc(requestRef, {
    responses: increment(1),
  });

  // Get request title for notification
  const requestSnap = await getDoc(requestRef);
  if (requestSnap.exists()) {
    const requestData = requestSnap.data() as FirestoreRequest;
    // Send notification to author
    await sendNotification({
      userId: requestData.authorId,
      title: "Yangi yordam taklifi! 🤝",
      message: `${helper.name} sizning "${requestData.title}" so'rovingizga yordam bermoqchi.`,
      type: "offer",
      relatedId: requestId,
    });
  }

  return docRef.id;
}

/** Get offers for a specific request */
export function subscribeOffers(
  requestId: string,
  callback: (offers: RequestOffer[]) => void
) {
  const q = query(
    collection(db, "requests", requestId, "offers"),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as RequestOffer));
    callback(data);
  });
}
