import { useEffect, useState } from "react";
import {
  CometChatConversations,
  CometChatMessageHeader,
  CometChatMessageList,
  CometChatMessageComposer,
} from "@cometchat/chat-uikit-react";
import "@cometchat/chat-uikit-react/css-variables.css";
import { initCometChat, ensureLogin } from "../lib/cometchat-init.js";

const LOGIN_UID = "cometchat-uid-3";

export default function ChatApp() {
  const [phase, setPhase] = useState("boot"); // boot | ready | error
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        console.log(`Initializing CometChat and logging in as: ${LOGIN_UID}`);
        await initCometChat();
        await ensureLogin(LOGIN_UID);

        if (!cancelled) setPhase("ready");
      } catch (e) {
        console.error("CometChat init/login error:", e);
        if (!cancelled) {
          setErrorMsg(String(e?.message || e));
          setPhase("error");
        }
      }
    })();

    return () => { cancelled = true; };
  }, []);

  const handleConversationClick = (activeItem) => {
    const maybeConv = activeItem?.getConversationWith ? activeItem.getConversationWith() : null;
    const item = maybeConv || activeItem;

    if (item?.getUid) {          // user
      setSelectedUser(item);
      setSelectedGroup(null);
    } else if (item?.getGuid) {  // group
      setSelectedGroup(item);
      setSelectedUser(null);
    } else {
      setSelectedUser(null);
      setSelectedGroup(null);
    }
  };

  if (phase === "boot") return <div style={{ padding: 16 }}>Loading chat…</div>;
  if (phase === "error") {
    return (
      <div style={{ padding: 16, color: "crimson" }}>
        <b>CometChat error:</b> {errorMsg}
      </div>
    );
  }

  return (
    <div className="conversations-with-messages">
      {/* LEFT: conversations */}
      <div className="conversations-wrapper">
        <CometChatConversations onItemClick={handleConversationClick} />
      </div>

      {/* RIGHT: header + list (scrolling) + composer */}
      <div className="messages-wrapper">
        {selectedUser || selectedGroup ? (
          <>
            <CometChatMessageHeader user={selectedUser} group={selectedGroup} />

            <div className="message-list-slot">
              <CometChatMessageList user={selectedUser} group={selectedGroup} />
            </div>

            <CometChatMessageComposer user={selectedUser} group={selectedGroup} />
          </>
        ) : (
          <div className="empty-conversation">Select a conversation to start</div>
        )}
      </div>
    </div>
  );
}
