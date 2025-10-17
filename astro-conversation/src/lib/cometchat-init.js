import { CometChatUIKit, UIKitSettingsBuilder } from "@cometchat/chat-uikit-react";

const APP_ID   = import.meta.env.PUBLIC_COMETCHAT_APP_ID;
const REGION   = import.meta.env.PUBLIC_COMETCHAT_REGION;
const AUTH_KEY = import.meta.env.PUBLIC_COMETCHAT_AUTH_KEY;

export async function initCometChat() {
  if (!APP_ID || !REGION || !AUTH_KEY) {
    throw new Error("Missing PUBLIC_COMETCHAT_* env vars.");
  }

  const settings = new UIKitSettingsBuilder()
    .setAppId(APP_ID)
    .setRegion(REGION)
    .setAuthKey(AUTH_KEY) // use Auth Tokens in prod
    .subscribePresenceForAllUsers()
    .build();

  await CometChatUIKit.init(settings);
}

export async function ensureLogin(uid) {
  const existing = await CometChatUIKit.getLoggedinUser();
  
  // If a different user is logged in, logout first
  if (existing && existing.getUid() !== uid) {
    console.log(`Switching from user ${existing.getUid()} to ${uid}`);
    await CometChatUIKit.logout();
  }
  
  // Login if no user is logged in or we just logged out
  const currentUser = await CometChatUIKit.getLoggedinUser();
  if (!currentUser) {
    await CometChatUIKit.login(uid);
    console.log(`Logged in as user: ${uid}`);
  } else {
    console.log(`Already logged in as user: ${uid}`);
  }
}

export async function logout() {
  await CometChatUIKit.logout();
}
