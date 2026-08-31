import { GenerateHTML, ProfileRoot, ProfileAsync } from ".";

const pause = ProfileAsync(
  (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
  {
    name: "pause",
    meta: { description: "pause execution using setTimeout" },
  },
);

const slowFunction = ProfileAsync(
  async (s: string) => {
    await pause(500);
    return s;
  },
  {
    name: "slowFunction",
    meta: { description: "A function that takes a little extra time." },
  },
);

const topfunction = ProfileRoot(
  async () => {
    await slowFunction("hello1");
    await slowFunction("hello2");

    await Promise.all([
      slowFunction("hello-concurrent1"),
      slowFunction("hello-concurrent2"),
    ]);

    return "boom";
  },
  {
    enabled: true,
    onCompletion: async (profile) => {
      const test = await GenerateHTML(profile, "/tmp/output.html");
      console.log(test);
    },
  },
);

const profileContext = await topfunction("hello");

console.log(JSON.stringify(profileContext, null, 2));
