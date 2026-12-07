import { createFileRoute } from "@tanstack/react-router";
import { getEntity } from "../features/atelier/route-resource";
import { RecordForm } from "../features/atelier/RecordForm";

export const Route = createFileRoute("/$resource/new")({
  beforeLoad: ({ params }) => { getEntity(params.resource); },
  component: ResourceRoute,
});

function ResourceRoute() {
  const { resource } = Route.useParams();
  return <RecordForm key={resource} entity={getEntity(resource)} />;
}
