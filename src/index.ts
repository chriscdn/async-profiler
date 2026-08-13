import { withContext, inject, type ProfileContext } from "./profile-context";
import fs from "fs/promises";
import path from "path";

const Profile = <Args extends unknown[], Return>(
  cb: (...args: Args) => Promise<Return>,
  {
    enabled,
    onCompletion,
  }: { enabled: boolean; onCompletion?: (profile: ProfileContext) => void },
) => {
  if (enabled) {
    return async (...args: Args): Promise<Return> => {
      console.warn("@chriscdn/async-profiler enabled");

      const name = "root";

      const children: ProfileContext[] = [];

      const start = performance.now();
      const data = await withContext({ children }, () => cb(...args));
      const end = performance.now();

      const profileContext = {
        name,
        duration: end - start,
        start,
        end,
        children,
        context: {},
      };

      onCompletion?.(profileContext);

      return data;
    };
  } else {
    return cb;
  }
};

const ProfileAsync = <Args extends unknown[], Return>(
  cb: (...args: Args) => Promise<Return>,
  { name }: { name: string },
) => {
  return async (...args: Args) => {
    const parentChildren = inject()?.children;

    if (Array.isArray(parentChildren)) {
      const children: ProfileContext[] = [];

      const start = performance.now();

      const data = await withContext({ children }, () => cb(...args));

      const end = performance.now();

      parentChildren.push({
        name,
        duration: end - start,
        start,
        end,
        context: { args },
        children,
      });

      return data;
    } else {
      return cb(...args);
    }
  };
};

const GenerateHTML = async (profile: ProfileContext, filePath: string) => {
  const templateFilePath = path.resolve(
    import.meta.dirname,
    "./html-template/index.html",
  );

  const template = await fs.readFile(templateFilePath, "utf-8");

  const output = template.replace(
    "/* __BENCHMARK_DATA__ */",
    JSON.stringify(profile),
  );

  await fs.writeFile(filePath, output, "utf-8");
};

export {
  Profile,
  ProfileAsync,
  GenerateHTML,
  // ProfilePromise
};
