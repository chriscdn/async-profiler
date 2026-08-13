import { createContext } from "@chriscdn/with-context";
import fs from "fs/promises";
import path from "path";
//#region src/profile-context.ts
const { withContext, inject, injectOrThrow } = createContext();
//#endregion
//#region src/index.ts
const Profile = (cb, { enabled, onCompletion }) => {
	if (enabled) return async (...args) => {
		console.warn("@chriscdn/async-profiler enabled");
		const name = "root";
		const children = [];
		const start = performance.now();
		const data = await withContext({ children }, () => cb(...args));
		const end = performance.now();
		const profileContext = {
			name,
			duration: end - start,
			start,
			end,
			children,
			context: {}
		};
		onCompletion?.(profileContext);
		return data;
	};
	else return cb;
};
const ProfileAsync = (cb, { name }) => {
	return async (...args) => {
		const parentChildren = inject()?.children;
		if (Array.isArray(parentChildren)) {
			const children = [];
			const start = performance.now();
			const data = await withContext({ children }, () => cb(...args));
			const end = performance.now();
			parentChildren.push({
				name,
				duration: end - start,
				start,
				end,
				context: { args },
				children
			});
			return data;
		} else return cb(...args);
	};
};
const GenerateHTML = async (profile, filePath) => {
	const templateFilePath = path.resolve(import.meta.dirname, "./html-template/index.html");
	const output = (await fs.readFile(templateFilePath, "utf-8")).replace("/* __BENCHMARK_DATA__ */", JSON.stringify(profile));
	await fs.writeFile(filePath, output, "utf-8");
};
//#endregion
export { GenerateHTML, Profile, ProfileAsync };

//# sourceMappingURL=index.mjs.map