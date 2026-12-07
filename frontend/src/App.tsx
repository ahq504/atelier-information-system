import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type { FunctionComponent } from "./common/types";
import type { TanstackRouter } from "./main";
import { useSession } from "./store/session";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
useSession.subscribe((state, previous) => {
	if (state.session !== previous.session) queryClient.clear();
});

type AppProps = { router: TanstackRouter };

const App = ({ router }: AppProps): FunctionComponent => {
	return (
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);
};

export default App;
