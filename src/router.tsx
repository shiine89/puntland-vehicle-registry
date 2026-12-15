import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Cross-fade between pages where the browser supports View Transitions;
    // styles.css shortens it and turns it off for reduced motion.
    defaultViewTransition: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
