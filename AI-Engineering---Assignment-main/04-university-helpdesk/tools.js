import { tool } from "langchain";
import { z } from "zod";
import { universityInformation } from "./data.js";
import { lookupUniversityInformation } from "./lookup.js";

const topics = universityInformation.map((entry) => entry.topic).join(", ");

export const getUniversityInformation = tool(
  ({ topic }) => {
    const result = lookupUniversityInformation(topic);
    console.log(`[tool] get_university_information topic=${JSON.stringify(topic)} found=${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description: `Retrieve the official university policy for one topic. Available topics: ${topics}. Call once per topic.`,
    schema: z.object({
      topic: z.string().describe(`The policy topic to look up, ideally one of: ${topics}.`),
    }),
  },
);
