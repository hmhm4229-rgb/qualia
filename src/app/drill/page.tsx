import { Suspense } from "react";
import DrillClient from "./DrillClient";

export default function DrillPage() {
  return (
    <Suspense>
      <DrillClient />
    </Suspense>
  );
}
