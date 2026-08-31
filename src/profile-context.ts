import { createContext } from "@chriscdn/with-context";

export type ProfileContext = {
  name: string;
  duration: number;
  start: number;
  end: number;
  children?: ProfileContext[];
  context: Record<string, any>;
};

const { withContext, inject, injectOrThrow } = createContext<{
  children: ProfileContext[];
  rootStart: number;
}>();

export { withContext, inject, injectOrThrow };
