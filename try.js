import { createClient } from "@supabase/supabase-js";

import { readFile } from "node:fs/promises";
import { basename } from "node:path";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

async function call(name, body) {
  const { data, error } = await supabase.functions.invoke(name, {
    body,
  });

  if (error) {
    console.error("Function:", name);
    console.error("Error:", error.message);

    if (error.context) {
      console.error("Status:", error.context.status);

      try {
        console.error(
          "Response:",
          await error.context.clone().text()
        );
      } catch (e) {
        console.error("Could not read response body");
      }
    }

    throw error;
  }

  return data;
}
const [command, arg] = process.argv.slice(2);

if (command === "ingest") {
  const result = await call("ingest", {
    title: basename(arg),
    content: await readFile(arg, "utf-8"),
  });

  console.log(result);
}

if (command === "chat") {
  const { answer, sources } = await call("chat", {
    question: arg
  });

  console.log(answer);
  sources.forEach((s, i) => console.log(`[${i + 1}] ${s.title}`));
}
