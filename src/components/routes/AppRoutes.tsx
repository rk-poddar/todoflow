import { Suspense } from "react";
import { useRoutes } from "react-router-dom";
import { routes } from "../../config/routes/index";
import { Loading } from "../ui/loading";

export const AppRoutes = () => {
  const element = useRoutes(routes);

  return (
    <Suspense fallback={<Loading />}>
      {element}
    </Suspense>
  );
}; 