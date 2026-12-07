import { createFileRoute } from "@tanstack/react-router";
import { getEntity } from "../features/atelier/route-resource";
import { EditPage } from "../features/atelier/ResourcePages";

export const Route = createFileRoute("/$resource/$id/edit")({
  beforeLoad: ({ params }) => { getEntity(params.resource); },
  component: ResourceRoute,
});

function ResourceRoute() {
  const { resource, id } = Route.useParams();
  return <EditPage key={resource + id} entity={getEntity(resource)} id={id} />;
}
