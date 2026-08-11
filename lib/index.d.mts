//#region src/profile-context.d.ts
type ProfileContext = {
  name: string;
  duration: number;
  start: number;
  end: number;
  children?: ProfileContext[];
  context: Record<string, any>;
};
//#endregion
//#region src/index.d.ts
declare const Profile: <Args extends unknown[], Return>(cb: (...args: Args) => Promise<Return>, { enabled, onCompletion }: {
  enabled: boolean;
  onCompletion?: (profile: ProfileContext) => void;
}) => (...args: Args) => Promise<Return>;
declare const ProfileAsync: <Args extends unknown[], Return>(cb: (...args: Args) => Promise<Return>, { name }: {
  name: string;
}) => (...args: Args) => Promise<Return>;
declare const GenerateHTML: (profile: ProfileContext, filePath: string) => Promise<void>;
//#endregion
export { GenerateHTML, Profile, ProfileAsync };
//# sourceMappingURL=index.d.mts.map