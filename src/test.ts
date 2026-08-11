import { GenerateHTML, Profile, ProfileAsync } from ".";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const slowFunction = ProfileAsync(
  async (s: string) => {
    await pause(500);
    return s;
  },
  { name: "slowFunction" },
);

// const slowFunctionR = ProfileAsync("slowfunctionR",);

const topfunction = Profile(
  async (arg: string) => {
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
