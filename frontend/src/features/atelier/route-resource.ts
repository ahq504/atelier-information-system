import { notFound } from "@tanstack/react-router";
import { entities } from "./entities";
import type { Resource } from "./model";

export function getEntity(resource: string) {
  if (!Object.prototype.hasOwnProperty.call(entities, resource)) throw notFound();
  return entities[resource as Resource];
}
