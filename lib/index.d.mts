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
//#region src/types.d.ts
type JSONPrimitive = string | number | boolean | null;
type JSONObject = {
  [key: string]: JSONValue;
};
type JSONArray = JSONValue[];
type JSONValue = JSONPrimitive | JSONObject | JSONArray;
//#endregion
//#region src/index.d.ts
declare const ProfileRoot: <Args extends unknown[], Return>(cb: (...args: Args) => Promise<Return>, { enabled, onCompletion }: {
  enabled: boolean;
  onCompletion?: (profile: ProfileContext) => void;
}) => (...args: Args) => Promise<Return>;
declare const ProfileAsync: <Args extends unknown[], Return>(cb: (...args: Args) => Promise<Return>, { name, meta }: {
  name: string;
  meta?: JSONObject;
}) => (...args: Args) => Promise<Return>;
declare const GenerateHTML: (profile: ProfileContext, filePath: string) => Promise<void>;
//#endregion
export { GenerateHTML, ProfileAsync, ProfileRoot };
//# sourceMappingURL=index.d.mts.map