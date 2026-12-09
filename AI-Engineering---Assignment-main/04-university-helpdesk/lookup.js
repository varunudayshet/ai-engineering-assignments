import { universityInformation } from "./data.js";

const normalise = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");

export function lookupUniversityInformation(topic) {
  const wanted = normalise(topic);
  const match = universityInformation.find((entry) => entry.topic === wanted);
  if (match) return { found: true, ...match };

  return {
    found: false,
    topic: wanted,
    message: "No university information is available for this topic.",
    availableTopics: universityInformation.map((entry) => entry.topic),
  };
}
