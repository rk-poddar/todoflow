import { syncClerkWithSupabase } from "@/lib/syncClerkWithSupabase";
import { useUser } from "@clerk/clerk-react";
import { Suspense, useEffect } from "react";
import { useRoutes } from "react-router-dom";
import { routes } from "../../config/routes/index";
import { Loading } from "../ui/loading";

export const AppRoutes = () => {
  const element = useRoutes(routes);
  const { isSignedIn, user } = useUser();

  useEffect(() => {
    if (isSignedIn && user) {
      syncClerkWithSupabase(user);
    }
  }, [isSignedIn, user]);

  return (
    <Suspense fallback={<Loading />}>
      {element}
    </Suspense>
  );
}; 