import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.tsx","./lib/**/*.tsx"], theme: { extend: { colors: { forest:"#1F5130",leaf:"#5FA845",mist:"#EEF4EA",grain:"#E0A526",soil:"#C4631F" } } } } satisfies Config;
