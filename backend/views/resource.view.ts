import type { ResourceName } from "../models/validation";

const publicSpecialistFields = ["id", "name", "slug", "specialty", "categoryId", "shortDescription", "welcomeMessage", "suggestedQuestions", "avatarUrl", "gender", "iconUrl", "isActive", "createdAt", "updatedAt"];
const publicCategoryFields = ["id", "name", "description", "icon", "createdAt"];

export function presentResource(resource: ResourceName, row: Record<string, unknown>, isPublic = false) {
  const output = { ...row };
  delete output.passwordHash;
  if (isPublic && resource === "specialists") return Object.fromEntries(publicSpecialistFields.filter((key) => key in output).map((key) => [key, output[key]]));
  if (isPublic && resource === "categories") return Object.fromEntries(publicCategoryFields.filter((key) => key in output).map((key) => [key, output[key]]));
  return output;
}
