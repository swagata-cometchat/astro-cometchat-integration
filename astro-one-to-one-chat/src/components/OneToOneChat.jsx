import { useEffect, useState } from "react";
import {
  CometChatUIKit,
  CometChatMessageHeader,
  CometChatMessageList,
  CometChatMessageComposer,
} from "@cometchat/chat-uikit-react";
import "@cometchat/chat-uikit-react/css-variables.css";
import { initCometChat, ensureLogin } from "../lib/cometchat-init.js";

// current user + peer
const LOGIN_UID  = import.meta.env.PUBLIC_COMETCHAT_LOGIN_UID;   // e.g., cometchat-uid-3
const TARGET_UID = import.meta.env.PUBLIC_COMETCHAT_TARGET_UID;  // e.g., cometchat-uid-1

export default function OneToOneChat() {
  const [phase, setPhase] = useState("boot"); // boot | ready | error
  const [errorMsg, setErrorMsg] = useState("");
  const [peer, setPeer] = useState(null);     // CometChat.User

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (!LOGIN_UID || !TARGET_UID) {
          throw new Error("Missing PUBLIC_COMETCHAT_LOGIN_UID or PUBLIC_COMETCHAT_TARGET_UID.");
        }

        // 1) Initialize CometChat
        await initCometChat();

        // 2) Handle user switching - logout if different user
        try {
          const currentUser = await CometChatUIKit.getLoggedinUser();
          if (currentUser && currentUser.uid !== LOGIN_UID) {
            await CometChatUIKit.logout();
          }
        } catch (error) {
          // No existing user session
        }

        // 3) Ensure logged in as correct user
        await ensureLogin(LOGIN_UID);

        // 4) Fetch the peer user
        const { CometChat } = await import("@cometchat/chat-sdk-javascript");
        const u = await CometChat.getUser(TARGET_UID);

        if (!cancelled) {
          setPeer(u);
          setPhase("ready");
        }
      } catch (e) {
        if (!cancelled) {
          setErrorMsg(String(e?.message || e));
          setPhase("error");
        }
      }
    })();

    return () => { cancelled = true; };
  }, [LOGIN_UID, TARGET_UID]); // Re-run when these change

  if (phase === "boot")  return (
    <div style={{ padding: 16 }}>
      <div>Loading…</div>
    </div>
  );
  
  if (phase === "error") return (
    <div style={{ padding: 16, color: "crimson" }}>
      <div><b>Error:</b> {errorMsg}</div>
    </div>
  );

  if (!peer) return <div className="cc-one-to-one__empty">Invalid target user.</div>;

  return (
    <div className="cc-one-to-one">
      <CometChatMessageHeader user={peer} />
      <div className="cc-one-to-one__list-slot">
        <CometChatMessageList user={peer} />
      </div>
      <CometChatMessageComposer user={peer} />
    </div>
  );
}
