import { createRootRoute } from "@tanstack/react-router";
import { Workspace } from "../components/layout/Workspace";
import { NotFound } from "../components/layout/NotFound";

export const Route = createRootRoute({ component: Workspace, notFoundComponent: NotFound });
