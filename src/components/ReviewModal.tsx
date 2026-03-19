import { useState } from "react";
import { Star, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  helperName: string;
}

export function ReviewModal({ isOpen, onClose, onSubmit, helperName }: ReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSubmit(rating, comment);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-border animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">Xizmatni baholash</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-6 h-6" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground mb-6 text-center">
          <b>{helperName}</b> ning yordami sizga maqul keldimi?
        </p>

        <div className="flex justify-center gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className="transition-transform active:scale-90"
            >
              <Star
                className={`w-10 h-10 ${
                  star <= rating ? "fill-accent text-accent" : "text-muted border-muted"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="mb-6">
          <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block px-1">
            Izoh (ixtiyoriy)
          </label>
          <Textarea
            placeholder="Yordam qanday o'tdi?..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="rounded-xl bg-secondary/30 resize-none border-none focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-6 rounded-2xl font-bold text-base bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "G'alaba! (Saqlash)"}
        </Button>
      </div>
    </div>
  );
}
