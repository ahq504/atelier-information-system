import { createFileRoute } from "@tanstack/react-router";
import { getEntity } from "../features/atelier/route-resource";
import { ListPage } from "../features/atelier/ResourcePages";

export const Route = createFileRoute("/$resource/")({
  beforeLoad: ({ params }) => { getEntity(params.resource); },
  component: ResourceRoute,
});

function ResourceRoute() {
  const { resource } = Route.useParams();
  return <ListPage entity={getEntity(resource)} />;
}
