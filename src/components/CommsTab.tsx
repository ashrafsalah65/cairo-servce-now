import React, { useMemo, useRef, useState } from 'react';
import {
  Send,
  Users,
  Smile,
  ImagePlus,
  FileText,
  Phone,
  Plus,
  AlertTriangle,
  Shield,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { EMOJI_QUICK_SET } from '../data/seed';
import { isManagerRole } from '../utils/helpers';
import { QuickModal } from './QuickModal';

export const CommsTab: React.FC = () => {
  const {
    users,
    currentUser,
    groups,
    messages,
    sendMessage,
    createGroup,
    broadcastRapidAlert,
    notify,
  } = useApp();

  const [mode, setMode] = useState<'groups' | 'dm' | 'mgmt' | 'rapid'>('groups');
  const [activeChannel, setActiveChannel] = useState<string>('group:g1');
  const [draft, setDraft] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);

  // Create group modal (max 10 members)
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const [gName, setGName] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gMembers, setGMembers] = useState<string[]>(currentUser ? [currentUser.id] : []);

  // Article attachment modal
  const [articleOpen, setArticleOpen] = useState(false);
  const [artTitle, setArtTitle] = useState('');
  const [artBody, setArtBody] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  const channelMessages = useMemo(
    () => messages.filter((m) => m.channelId === activeChannel),
    [messages, activeChannel]
  );

  const activeGroup = useMemo(
    () => (activeChannel.startsWith('group:') ? groups.find((g) => `group:${g.id}` === activeChannel) : null),
    [activeChannel, groups]
  );

  const activeUser = useMemo(() => {
    if (activeChannel.startsWith('dm:')) {
      const ids = activeChannel.replace('dm:', '').split('_');
      const other = ids.find((id) => id !== currentUser?.id);
      return users.find((u) => u.id === other) || null;
    }
    if (activeChannel.startsWith('mgmt:')) {
      const uid = activeChannel.replace('mgmt:', '');
      return users.find((u) => u.id === uid) || null;
    }
    return null;
  }, [activeChannel, currentUser, users]);

  const makeDmChannel = (otherId: string) => {
    const ids = [currentUser?.id || 'u1', otherId].sort();
    return `dm:${ids[0]}_${ids[1]}`;
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    if (activeChannel === 'rapid') {
      broadcastRapidAlert(draft.trim());
    } else {
      sendMessage({ channelId: activeChannel, text: draft.trim() });
    }
    setDraft('');
    setShowEmoji(false);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      sendMessage({
        channelId: activeChannel,
        text: draft.trim() || `Shared image: ${file.name}`,
        attachmentType: 'image',
        attachmentTitle: file.name,
        attachmentData: String(reader.result),
      });
      setDraft('');
      notify('Image attachment sent!', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSendArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artBody.trim()) return;
    sendMessage({
      channelId: activeChannel,
      text: `📰 Article shared: ${artTitle.trim()}`,
      attachmentType: 'article',
      attachmentTitle: artTitle.trim(),
      attachmentData: artBody.trim(),
    });
    setArtTitle('');
    setArtBody('');
    setArticleOpen(false);
    notify('Article shared in chat!', 'success');
  };

  const toggleMember = (id: string) => {
    setGMembers((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 10) {
        notify('Maximum 10 members allowed per group.', 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createGroup(gName, gDesc, gMembers);
    if (!res.ok) {
      notify(res.error || 'Could not create group', 'danger');
      return;
    }
    setGName('');
    setGDesc('');
    setNewGroupOpen(false);
  };

  const managers = users.filter((u) => isManagerRole(u.jobTitle));

  return (
    <div className="space-y-3">
      {/* Mode selector */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-2xl">
        {[
          { id: 'groups', label: 'Groups', ch: `group:${groups[0]?.id || 'g1'}` },
          { id: 'dm', label: '1-to-1', ch: makeDmChannel(users.find((u) => u.id !== currentUser?.id)?.id || 'u2') },
          { id: 'mgmt', label: 'Mgr Msg', ch: `mgmt:${currentUser?.id || 'u2'}` },
          { id: 'rapid', label: 'Alerts', ch: 'rapid' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id as typeof mode);
              setActiveChannel(tab.ch);
            }}
            className={`rounded-xl py-2 text-[10px] font-extrabold transition ${
              mode === tab.id ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
            }`}
          >
            {tab.id === 'rapid' ? '🚨 Alerts' : tab.label}
          </button>
        ))}
      </div>

      {/* Channel Picker Row */}
      {mode === 'groups' && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setGMembers(currentUser ? [currentUser.id] : []);
              setNewGroupOpen(true);
            }}
            className="shrink-0 rounded-2xl bg-cairo-800 text-white px-3 py-2 text-[11px] font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> New (≤10)
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveChannel(`group:${g.id}`)}
              className={`shrink-0 rounded-2xl px-3 py-2 text-[11px] font-bold border transition ${
                activeChannel === `group:${g.id}`
                  ? 'bg-cairo-50 border-cairo-500 text-cairo-900'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              <Users className="w-3 h-3 inline mr-1" />
              {g.name} ({g.memberIds.length}/10)
            </button>
          ))}
        </div>
      )}

      {mode === 'dm' && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {users
            .filter((u) => u.id !== currentUser?.id)
            .map((u) => {
              const ch = makeDmChannel(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setActiveChannel(ch)}
                  className={`shrink-0 rounded-2xl px-3 py-2 text-[11px] font-bold border text-left ${
                    activeChannel === ch
                      ? 'bg-cairo-50 border-cairo-500 text-cairo-900'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <div>{u.avatarEmoji} {u.name}</div>
                  <div className="text-[9px] text-slate-500 font-semibold">{u.primaryPhone}</div>
                </button>
              );
            })}
        </div>
      )}

      {mode === 'mgmt' && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {managers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveChannel(`mgmt:${m.id}`)}
              className={`shrink-0 rounded-2xl px-3 py-2 text-[11px] font-bold border text-left ${
                activeChannel === `mgmt:${m.id}`
                  ? 'bg-amber-50 border-amber-400 text-amber-950'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <Shield className="w-3 h-3 inline mr-1 text-amber-600" />
              {m.name}
              <div className="text-[9px] text-slate-500">{m.jobTitle} • {m.primaryPhone}</div>
            </button>
          ))}
        </div>
      )}

      {/* Active Chat Card */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-card overflow-hidden flex flex-col min-h-[380px]">
        {/* Header */}
        <div
          className={`px-4 py-3 border-b flex items-center justify-between ${
            activeChannel === 'rapid' ? 'bg-red-50 border-red-200' : 'bg-cairo-50/70 border-slate-100'
          }`}
        >
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-cairo-900 truncate flex items-center gap-1.5">
              {activeChannel === 'rapid' && <AlertTriangle className="w-4 h-4 text-red-600" />}
              {activeChannel === 'rapid'
                ? 'Rapid Issue Broadcast Channel'
                : activeGroup
                ? `${activeGroup.name} (${activeGroup.memberIds.length}/10 members)`
                : activeUser
                ? `${activeUser.avatarEmoji} ${activeUser.name}`
                : 'Manager–Staff Messaging'}
            </div>
            <div className="text-[10px] text-slate-500 truncate">
              {activeChannel === 'rapid'
                ? 'Urgent operational notices visible to all users on shift'
                : activeGroup
                ? activeGroup.description
                : activeUser
                ? `${activeUser.jobTitle} • 📞 ${activeUser.primaryPhone}`
                : 'Direct communication between management & staff'}
            </div>
          </div>
          {activeUser && (
            <a
              href={`tel:${activeUser.primaryPhone}`}
              className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-cairo-800 shrink-0"
              title="Call colleague"
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto max-h-[320px] bg-slate-50/40">
          {channelMessages.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              <MessageSquare className="w-7 h-7 mx-auto mb-1.5 opacity-40" />
              No messages yet. Start the conversation below!
            </div>
          ) : (
            channelMessages.map((msg) => {
              const mine = msg.senderId === currentUser?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[9px] text-slate-500 mb-0.5 px-1">
                    <strong>{msg.senderName}</strong>
                    {msg.senderPhone && ` • ${msg.senderPhone}`} • {msg.timestamp}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-soft ${
                      msg.isUrgent
                        ? 'bg-red-600 text-white'
                        : mine
                        ? 'bg-cairo-800 text-white'
                        : 'bg-white text-slate-800 border border-slate-200'
                    }`}
                  >
                    <div>{msg.text}</div>
                    {msg.attachmentType === 'image' && msg.attachmentData && (
                      <img
                        src={msg.attachmentData}
                        alt={msg.attachmentTitle || 'Attachment'}
                        className="mt-2 rounded-xl max-h-40 w-full object-cover border border-white/20"
                      />
                    )}
                    {msg.attachmentType === 'article' && (
                      <div
                        className={`mt-2 rounded-xl p-2.5 border text-[11px] ${
                          mine
                            ? 'bg-white/10 border-white/20 text-white'
                            : 'bg-cairo-50 border-cairo-100 text-slate-800'
                        }`}
                      >
                        <div className="font-extrabold">📰 {msg.attachmentTitle}</div>
                        <p className="mt-1 opacity-90">{msg.attachmentData}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Emoji Quick Strip */}
        {showEmoji && (
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {EMOJI_QUICK_SET.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setDraft((d) => d + em)}
                className="text-lg hover:scale-125 transition"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowEmoji((v) => !v)}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0"
            title="Emojis"
          >
            <Smile className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0"
            title="Attach image"
          >
            <ImagePlus className="w-4 h-4" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
          <button
            type="button"
            onClick={() => setArticleOpen(true)}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0"
            title="Attach article"
          >
            <FileText className="w-4 h-4" />
          </button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              activeChannel === 'rapid' ? 'Broadcast urgent issue...' : 'Write a message...'
            }
            className="flex-1 min-w-0 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:border-cairo-500 focus:outline-none"
          />
          <button
            type="submit"
            className={`w-9 h-9 rounded-2xl text-white flex items-center justify-center shrink-0 ${
              activeChannel === 'rapid' ? 'bg-red-600' : 'bg-cairo-800'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Create Group Modal */}
      <QuickModal
        open={newGroupOpen}
        onClose={() => setNewGroupOpen(false)}
        title="Create Team Chat Group"
        subtitle={`Select colleagues (${gMembers.length}/10 max members)`}
      >
        <form onSubmit={handleCreateGroup} className="space-y-3">
          <input
            required
            value={gName}
            onChange={(e) => setGName(e.target.value)}
            placeholder="Group Name *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <input
            value={gDesc}
            onChange={(e) => setGDesc(e.target.value)}
            placeholder="Short description"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="space-y-1.5 max-h-52 overflow-y-auto">
            {users.map((u) => {
              const selected = gMembers.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleMember(u.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-xs flex items-center justify-between ${
                    selected
                      ? 'bg-cairo-50 border-cairo-500 text-cairo-900 font-bold'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <span>
                    {u.avatarEmoji} {u.name} — {u.primaryPhone}
                  </span>
                  <span>{selected ? '✓' : '+'}</span>
                </button>
              );
            })}
          </div>
          <button
            type="submit"
            className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold"
          >
            Create Group ({gMembers.length}/10)
          </button>
        </form>
      </QuickModal>

      {/* Attach Article Modal */}
      <QuickModal
        open={articleOpen}
        onClose={() => setArticleOpen(false)}
        title="Share Article / Notice"
        subtitle="Attach a written bulletin or article to the conversation"
      >
        <form onSubmit={handleSendArticle} className="space-y-3">
          <input
            required
            value={artTitle}
            onChange={(e) => setArtTitle(e.target.value)}
            placeholder="Article Headline *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <textarea
            rows={4}
            required
            value={artBody}
            onChange={(e) => setArtBody(e.target.value)}
            placeholder="Paste article summary, memo, or instructions..."
            className="w-full rounded-xl border border-slate-200 p-3 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold"
          >
            Share Article
          </button>
        </form>
      </QuickModal>
    </div>
  );
};
