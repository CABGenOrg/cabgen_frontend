import { dashboardFixture } from "./mocks/dashboardFixture";
import type { DashboardSample } from "./types";

export const getDashboardSamples = async (): Promise<DashboardSample[]> =>
  // TODO(migrate): replace fixture with API fetch using getInternalApiUrl()
  dashboardFixture;
