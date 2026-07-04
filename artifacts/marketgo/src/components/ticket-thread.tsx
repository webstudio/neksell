import { useRef, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Loader2, Clock } from "lucide-react";

const TOKEN = () => localStorage.getItem("token");
async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN()}`, ...(opts.headers ?? {}) },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

type Message = {
  id: number;
  ticket_id: number;
  user_id: number | null;
  sender_role: string;
  sender_name: string | null;
  message: string;
  created_at: string;
};

const ROLE_STYLE: Record<string, { bubble: string; avatar: string; label: string }> = {
  admin:     { bubble: "bg-orange-50 border border-orange-100",   avatar: "bg-orange-100 text-orange-600",   label: "Admin"     },
  seller:    { bubble: "bg-blue-50 border border-blue-100",       avatar: "bg-blue-100 text-blue-600",       label: "Seller"    },
  buyer:     { bubble: "bg-emerald-50 border border-emerald-100", avatar: "bg-emerald-100 text-emerald-600", label: "Buyer"     },
  affiliate: { bubble: "bg-purple-50 border border-purple-100",   avatar: "bg-purple-100 text-purple-600",   label: "Affiliate" },
};

function getInitial(name: string | null, role: string) {
  if (name) return name.charAt(0).toUpperCase();
  return role.charAt(0).toUpperCase();
}

type Props = {
  ticketId: number;
  currentUserId: number;
  currentUserName: string;
  currentUserRole: string;
  ticketStatus: string;
  isAdmin?: boolean;
  onStatusChange?: (status: string) => void;
  statusUpdating?: boolean;
};

export function TicketThread({
  ticketId, currentUserId, currentUserName, currentUserRole,
  ticketStatus, isAdmin, onStatusChange, statusUpdating,
}: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [reply, setReply] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["ticket-messages", ticketId],
    queryFn: () => apiFetch(`/support/tickets/${ticketId}/messages`),
    refetchInterval: 10_000,
  });

  const sendMsg = useMutation({
    mutationFn: (message: string) =>
      apiFetch(`/support/tickets/${ticketId}/messages`, { method: "POST", body: JSON.stringify({ message }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ticket-messages", ticketId] });
      qc.invalidateQueries({ queryKey: ["my-tickets"] });
      qc.invalidateQueries({ queryKey: ["seller-tickets"] });
      qc.invalidateQueries({ queryKey: ["affiliate-tickets"] });
      qc.invalidateQueries({ queryKey: ["admin-tickets"] });
      setReply("");
    },
    onError: (e: Error) => toast({ title: "Failed to send", description: e.message, variant: "destructive" }),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const canReply = ticketStatus !== "closed" && ticketStatus !== "resolved";

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Message thread */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 min-h-0">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">No messages yet</div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.user_id === currentUserId;
            const style = ROLE_STYLE[msg.sender_role] ?? ROLE_STYLE.buyer;
            const name = msg.sender_name ?? msg.sender_role;
            return (
              <div key={msg.id} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${style.avatar}`}>
                  {getInitial(msg.sender_name, msg.sender_role)}
                </div>
                {/* Bubble */}
                <div className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                  <div className={`flex items-baseline gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                    <span className="text-xs font-semibold text-gray-700">{isMe ? "You" : name}</span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize ${style.avatar}`}>
                      {style.label}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(msg.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className={`px-4 py-2.5 rounded-2xl text-sm text-gray-700 leading-relaxed ${style.bubble} ${isMe ? "rounded-tr-sm" : "rounded-tl-sm"}`}>
                    {msg.message}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Footer: status (admin) + reply input */}
      <div className="border-t border-gray-100 px-5 py-4 bg-white shrink-0 space-y-3">
        {/* Status control — admin only */}
        {isAdmin && onStatusChange && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium shrink-0">Status:</span>
            <Select value={ticketStatus} onValueChange={onStatusChange} disabled={statusUpdating}>
              <SelectTrigger className="h-8 text-xs w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            {statusUpdating && <Loader2 className="w-3 h-3 animate-spin text-gray-400" />}
          </div>
        )}

        {/* Reply input */}
        {canReply ? (
          <div className="flex gap-2 items-end">
            <Textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={`Reply as ${currentUserName}…`}
              rows={2}
              className="flex-1 resize-none text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && reply.trim()) {
                  e.preventDefault();
                  sendMsg.mutate(reply.trim());
                }
              }}
            />
            <Button
              onClick={() => reply.trim() && sendMsg.mutate(reply.trim())}
              disabled={sendMsg.isPending || !reply.trim()}
              size="sm"
              className="bg-orange-500 hover:bg-orange-600 h-10 px-4 gap-1.5 shrink-0"
            >
              {sendMsg.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-gray-400 bg-gray-50 rounded-xl px-4 py-2.5">
            <Clock className="w-4 h-4 shrink-0" />
            This ticket is {ticketStatus}. Reopen it to reply.
          </div>
        )}
        <p className="text-[10px] text-gray-300">Ctrl+Enter to send quickly</p>
      </div>
    </div>
  );
}
