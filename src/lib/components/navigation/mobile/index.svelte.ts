import { writable } from "svelte/store";

export const isDrawerOpen = writable(false);
export const closeDrawer = () => isDrawerOpen.set(false);
export const openDrawer = () => isDrawerOpen.set(true);