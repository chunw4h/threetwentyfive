"use client";

import { useSyncExternalStore } from "react";
import {
  getFoldersSnapshot,
  getServerFoldersSnapshot,
  subscribeFolders,
} from "./folder-store";
import {
  getLinksSnapshot,
  getServerLinksSnapshot,
  subscribeLinks,
} from "./link-store";

export function useFolders() {
  return useSyncExternalStore(
    subscribeFolders,
    getFoldersSnapshot,
    getServerFoldersSnapshot,
  );
}

export function useLinks() {
  return useSyncExternalStore(
    subscribeLinks,
    getLinksSnapshot,
    getServerLinksSnapshot,
  );
}
